/* Sawalef hook text: six kinetic styles for the video effects editor. The words come from the captions of the clip
   (window.__saSpeech, added by fxhooks.py) and light up as they are spoken; typed text in the clip wins over speech.
   The looks follow the six type voices of the "reel hook text animations" file; everything is drawn here. */
(function () {
  function cl(v, a, b) { return Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, v)); }
  function ease(x) { x = cl(x); return x * x * (3 - 2 * x); }
  function back(x) { x = cl(x); var y = x - 1; return 1 + 2.7 * y * y * y + 1.7 * y * y; }
  var ARX = /[\u0590-\u08FF]/;
  var FONTS = [["HkBig", "big-shoulders-display", 900, "normal", "latin"], ["HkSerif", "instrument-serif", 400, "italic", "latin"], ["HkWide", "unbounded", 800, "normal", "latin"], ["HkHand", "caveat", 700, "normal", "latin"], ["HkMono", "space-mono", 700, "normal", "latin"], ["HkInter", "inter", 900, "normal", "latin"],
    ["HkArBig", "lalezar", 400, "normal", "arabic"], ["HkArSerif", "amiri", 700, "normal", "arabic"], ["HkArHand", "aref-ruqaa", 700, "normal", "arabic"], ["HkArBold", "cairo", 900, "normal", "arabic"]];
  var asked = false;
  function load() {
    if (asked || typeof FontFace === "undefined") return; asked = true;
    FONTS.forEach(function (f) { new FontFace(f[0], "url(https://cdn.jsdelivr.net/npm/@fontsource/" + f[1] + "@5/files/" + f[1] + "-" + f[4] + "-" + f[2] + "-" + f[3] + ".woff2)", { style: "normal" }).load().then(function (x) { document.fonts.add(x); }).catch(function () {}); });
  }
  var FAM = { big: ["HkBig", "HkArBig"], serif: ["HkSerif", "HkArSerif"], wide: ["HkWide", "HkArBold"], hand: ["HkHand", "HkArHand"], mono: ["HkMono", "HkArBold"], stack: ["HkInter", "HkArBold"] };
  function font(a, kind, size, str) { a.font = size + "px " + FAM[kind][ARX.test(str) ? 1 : 0] + ", Cairo, sans-serif"; a.direction = ARX.test(str) ? "rtl" : "ltr"; }
  function up(s) { return ARX.test(s) ? s : s.toUpperCase(); }
  /* the sentence on screen: what is being said, or the typed text, or a sample; with a start time for every word */
  function words(e, sample, thumb) {
    var now = e.st + e.t, speech = thumb ? null : window.__saSpeech, typed = String(e.text || "").trim(), sp = !typed && speech ? speech(now) : null, text, s0, s1;
    if (typed) { text = typed.split("|").join(" "); s0 = 0; s1 = Math.max(1, e.d * 0.7); now = e.t; }
    else if (sp && sp.text) { text = sp.text; s0 = sp.s; s1 = sp.e; }
    else if (speech && speech.any && speech.any()) return null; /* a pause between sentences */
    else { var lg = document.documentElement.lang; text = lg === "ar" ? sample[0] : sample[1]; s0 = 0; s1 = Math.min(e.d * 0.75, 2.6); now = e.t; }
    var ws = text.split(/\s+/).filter(Boolean), all = ws.reduce(function (n, w) { return n + w.length + 1; }, 0), p = 0;
    var list = ws.map(function (w) { var at = s0 + (s1 - s0) * p / all; p += w.length + 1; return { w: w, at: at }; });
    var idx = -1; for (var i = 0; i < list.length; i++) if (now >= list[i].at - 0.04) idx = i;
    return { list: list, i: Math.max(0, idx), now: now };
  }
  /* the few words around the one being said */
  function chunk(v, n) { var a = Math.floor(v.i / n) * n; return { from: a, list: v.list.slice(a, a + n), cur: v.i - a }; }
  /* lines that fit the width, shrinking the type if a single word is too wide */
  function lay(a, kind, list, size, max) {
    var str = list.map(function (o) { return o.w; }).join(" "), rtl = ARX.test(str), lines, gap, wide;
    for (var guard = 0; guard < 12; guard++) {
      font(a, kind, size, str); gap = size * 0.26; lines = [[]]; var w = 0; wide = false;
      list.forEach(function (o, i) { var t = kind === "big" || kind === "wide" || kind === "stack" ? up(o.w) : o.w, ww = a.measureText(t).width; if (ww > max) wide = true; if (w && w + gap + ww > max) { lines.push([]); w = 0; } lines[lines.length - 1].push({ t: t, w: ww, i: i, at: o.at }); w += (w ? gap : 0) + ww; });
      if (!wide) break; size *= 0.88;
    }
    return { lines: lines, size: size, gap: gap, rtl: rtl };
  }
  /* each word placed in reading order, centred on cx */
  function each(a, L, cx, cy, lh, fn) {
    L.lines.forEach(function (line, n) {
      var total = line.reduce(function (s, o) { return s + o.w; }, 0) + L.gap * (line.length - 1), x = L.rtl ? cx + total / 2 : cx - total / 2, y = cy + (n - (L.lines.length - 1) / 2) * lh;
      line.forEach(function (o) { var mid = L.rtl ? x - o.w / 2 : x + o.w / 2; a.textAlign = "center"; a.textBaseline = "middle"; fn(o, mid, y, total); x += (L.rtl ? -1 : 1) * (o.w + L.gap); });
    });
  }
  /* a block of height h kept off the face: always just under it (lower third on landscape), so it does not jump between words */
  function spot(a, e, h) { var W = a.canvas.width, H = a.canvas.height, hd = e.head || { y: H * 0.36, r: H * 0.1 }; if (W > H) return H * 0.94 - h / 2; return Math.min(H * 0.92 - h / 2, hd.y + hd.r * 2.1 + h / 2); }
  /* type sizes follow the frame width, held back on a landscape frame */
  function unit(W, H) { return Math.min(W, H * 0.75); }
  function mark(e) { window.__saHookAt = e.st + e.t; }
  function draw(kind, sample, paint) {
    return function (a, e) {
      load(); var thumb = a.canvas.width < 300 && a.canvas.height < 300, v = words(e, sample, thumb); if (!v) return; var W = a.canvas.width, H = a.canvas.height, out = cl((e.d - e.t) / 0.2);
      if (!thumb) mark(e); a.save(); a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = out; a.lineJoin = "round"; paint(a, e, v, W, H); a.restore();
    };
  }
  var FX = [];
  function add(id, name, desc, paint, sample, extra) {
    var f = { id: id, tag: "HOOK", name: name, desc: desc, dur: 6, text: "", front: draw(id.slice(3), sample, paint) };
    for (var k in extra || {}) f[k] = extra[k]; FX.push(f);
  }
  /* 1: giant condensed words that slam in, with an outline echo */
  add("hk-big", "Hook raksasa", "Huruf tinggi raksasa menghantam masuk, ikut omonganmu kata demi kata", function (a, e, v, W, H) {
    var c = chunk(v, 3), L = lay(a, "big", c.list, unit(W, H) * 0.2, W * 0.9), lh = L.size * 1.06, cy = spot(a, e, L.lines.length * lh);
    each(a, L, W / 2, cy, lh, function (o, x, y) {
      var k = cl((v.now - o.at) / 0.16); if (v.now < o.at - 0.04) return;
      a.save(); a.translate(x, y); var s = 1.25 - 0.25 * back(k); a.scale(s, s);
      a.lineWidth = L.size * 0.035; a.strokeStyle = "rgba(255,255,255," + 0.55 * (1 - cl((v.now - o.at) / 0.5)) + ")"; var g = 1 + 0.15 * cl((v.now - o.at) / 0.5); a.save(); a.scale(g, g); a.strokeText(o.t, 0, 0); a.restore();
      a.shadowColor = "rgba(0,0,0,.55)"; a.shadowBlur = L.size * 0.16; a.shadowOffsetY = L.size * 0.05; a.fillStyle = o.i === c.cur ? "#ffd61f" : "#ffffff"; a.fillText(o.t, 0, 0); a.restore();
    });
  }, ["توقّف واسمع هذا", "Stop and hear this"], { shake: function (e) { return window.__saSpeech && e.t < 0.25 ? 3 : 0; } });
  /* 2: an italic serif that drifts out of a blur, under a soft beam of light */
  add("hk-serif", "Hook elegan", "Huruf serif miring muncul halus dari kabur, dengan sorot cahaya, ikut omonganmu", function (a, e, v, W, H) {
    var c = chunk(v, 5), L = lay(a, "serif", c.list, unit(W, H) * 0.115, W * 0.86), lh = L.size * 1.35, cy = spot(a, e, L.lines.length * lh);
    var g = a.createLinearGradient(0, cy - lh * 2, 0, cy + lh * 2); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.5, "rgba(0,0,0,.45)"); g.addColorStop(1, "rgba(0,0,0,0)"); a.fillStyle = g; a.fillRect(0, cy - lh * 2, W, lh * 4);
    var bx = ((e.t * 0.35) % 1.6 - 0.3) * W; a.save(); a.translate(bx, cy); a.rotate(0.35); var bg = a.createLinearGradient(-W * 0.12, 0, W * 0.12, 0); bg.addColorStop(0, "rgba(255,230,180,0)"); bg.addColorStop(0.5, "rgba(255,230,180,.16)"); bg.addColorStop(1, "rgba(255,230,180,0)"); a.fillStyle = bg; a.fillRect(-W * 0.12, -H * 0.25, W * 0.24, H * 0.5); a.restore();
    each(a, L, W / 2, cy, lh, function (o, x, y) {
      var k = ease((v.now - o.at) / 0.35); if (k <= 0) return; a.save(); a.globalAlpha *= k; if (k < 0.98 && "filter" in a) a.filter = "blur(" + (1 - k) * 14 + "px)";
      a.shadowColor = "rgba(0,0,0,.6)"; a.shadowBlur = 14; a.fillStyle = o.i === c.cur ? "#ffe3a8" : "#ffffff"; a.fillText(o.t, x, y + (1 - k) * 26); a.restore();
    });
  }, ["الحكاية تبدأ من هنا", "The story starts right here"]);
  /* 3: wide letters on solid bars that wipe in line by line */
  add("hk-wide", "Hook blok", "Tulisan lebar di atas blok warna yang menyapu masuk, ikut omonganmu", function (a, e, v, W, H) {
    var c = chunk(v, 4), L = lay(a, "wide", c.list, unit(W, H) * 0.085, W * 0.8), lh = L.size * 1.6, cy = spot(a, e, L.lines.length * lh);
    L.lines.forEach(function (line, n) {
      var total = line.reduce(function (s, o) { return s + o.w; }, 0) + L.gap * (line.length - 1), y = cy + (n - (L.lines.length - 1) / 2) * lh, k = ease((v.now - line[0].at) / 0.22); if (k <= 0) return;
      var bw = total + L.size * 0.7, x = L.rtl ? W / 2 + bw / 2 - bw * k : W / 2 - bw / 2; a.fillStyle = n % 2 ? "#ffffff" : "#4b3df0"; a.fillRect(x, y - lh * 0.43, bw * k, lh * 0.86);
    });
    each(a, L, W / 2, cy, lh, function (o, x, y) {
      var n = 0; L.lines.forEach(function (line, m) { if (line.indexOf(o) >= 0) n = m; });
      if (v.now < o.at - 0.04) return; a.fillStyle = o.i === c.cur ? (n % 2 ? "#4b3df0" : "#ffe14d") : n % 2 ? "#15131f" : "#ffffff"; a.fillText(o.t, x, y);
    });
  }, ["لا تفوّت هذه المعلومة", "Do not miss this one"]);
  /* 4: handwriting written on, with a marker stroke under the word being said */
  add("hk-hand", "Hook tulisan tangan", "Seperti ditulis tangan, plus garis spidol di kata yang lagi diucapkan", function (a, e, v, W, H) {
    var c = chunk(v, 5), L = lay(a, "hand", c.list, unit(W, H) * 0.13, W * 0.86), lh = L.size * 1.25, cy = spot(a, e, L.lines.length * lh);
    each(a, L, W / 2, cy, lh, function (o, x, y) {
      var k = cl((v.now - o.at) / 0.3); if (k <= 0) return; a.save(); a.beginPath(); a.rect(L.rtl ? x + o.w / 2 - (o.w + 20) * k : x - o.w / 2 - 10, y - lh, (o.w + 20) * k, lh * 2); a.clip();
      a.lineWidth = L.size * 0.13; a.strokeStyle = "rgba(10,10,14,.85)"; a.strokeText(o.t, x, y); a.fillStyle = "#ffffff"; a.fillText(o.t, x, y); a.restore();
      if (o.i === c.cur) { var q = ease((v.now - o.at) / 0.35), x0 = L.rtl ? x + o.w / 2 : x - o.w / 2, dirx = L.rtl ? -1 : 1; a.strokeStyle = "#ff5a3c"; a.lineWidth = L.size * 0.085; a.lineCap = "round"; a.beginPath(); a.moveTo(x0, y + L.size * 0.52); a.quadraticCurveTo(x0 + dirx * o.w * 0.5 * q, y + L.size * 0.66, x0 + dirx * o.w * q, y + L.size * 0.46); a.stroke(); }
    });
  }, ["عندي لك سر صغير", "I have a little secret"]);
  /* 5: typed in a terminal window */
  add("hk-mono", "Hook ketik", "Diketik huruf demi huruf di jendela gelap, kursornya kedip, ikut omonganmu", function (a, e, v, W, H) {
    var c = chunk(v, 6), L = lay(a, "mono", c.list, unit(W, H) * 0.066, Math.min(W * 0.74, unit(W, H) * 1.05)), lh = L.size * 1.55, bh = L.lines.length * lh + L.size * 2, bw = Math.min(W * 0.86, unit(W, H) * 1.2), cy = spot(a, e, bh), x0 = (W - bw) / 2, y0 = cy - bh / 2, k = back(e.t / 0.25);
    a.translate(W / 2, cy); a.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k); a.translate(-W / 2, -cy);
    a.fillStyle = "rgba(12,14,18,.92)"; a.beginPath(); a.roundRect(x0, y0, bw, bh, L.size * 0.45); a.fill();
    ["#ff5f57", "#febc2e", "#28c840"].forEach(function (col, i) { a.fillStyle = col; a.beginPath(); a.arc(x0 + L.size * (0.6 + i * 0.55), y0 + L.size * 0.55, L.size * 0.16, 0, 7); a.fill(); });
    each(a, L, W / 2, cy + L.size * 0.45, lh, function (o, x, y) {
      var k2 = cl((v.now - o.at) / Math.max(0.12, o.t.length * 0.035)); if (v.now < o.at - 0.04) return; var shown = ARX.test(o.t) ? o.t : o.t.slice(0, Math.ceil(o.t.length * k2));
      a.fillStyle = o.i === c.cur ? "#7dff9b" : "#f1f3f5"; a.save(); if (ARX.test(o.t)) { a.beginPath(); a.rect(x + o.w / 2 - o.w * k2, y - lh, o.w * k2 + 2, lh * 2); a.clip(); } a.textAlign = L.rtl ? "right" : "left"; a.fillText(shown, L.rtl ? x + o.w / 2 : x - o.w / 2, y); a.restore();
      if (o.i === c.cur && Math.floor(e.t * 3) % 2 === 0) { a.fillStyle = "#7dff9b"; var cw = a.measureText(shown).width; a.fillRect(L.rtl ? x + o.w / 2 - (ARX.test(o.t) ? o.w * k2 : cw) - L.size * 0.4 : x - o.w / 2 + cw + L.size * 0.1, y - L.size * 0.45, L.size * 0.3, L.size * 0.9); }
    });
  }, ["اكتب هذه الفكرة عندك", "Write this idea down"]);
  /* 6: heavy words stacking up one per line, the newest one in a yellow box, camera stepping closer */
  add("hk-stack", "Hook tumpuk", "Kata tebal menumpuk satu per baris, kata terbaru diberi kotak kuning, kamera ikut maju", function (a, e, v, W, H) {
    var c = chunk(v, 3), rows = c.list.map(function (o) { return lay(a, "stack", [o], unit(W, H) * 0.14, W * 0.82); }), lh = unit(W, H) * 0.17, cy = spot(a, e, c.list.length * lh);
    rows.forEach(function (L, i) {
      var o = c.list[i], k = cl((v.now - o.at) / 0.18); if (v.now < o.at - 0.04) return; var y = cy + (i - (c.list.length - 1) / 2) * lh, w = L.lines[0][0];
      font(a, "stack", L.size, w.t); a.textAlign = "center"; a.textBaseline = "middle";
      a.save(); a.translate(W / 2 + (1 - back(k)) * (i % 2 ? -W * 0.25 : W * 0.25), y); a.rotate(i === c.cur ? -0.035 : 0);
      if (i === c.cur) { a.fillStyle = "#ffd61f"; a.beginPath(); a.roundRect(-w.w / 2 - L.size * 0.22, -L.size * 0.66, w.w + L.size * 0.44, L.size * 1.3, L.size * 0.16); a.fill(); a.fillStyle = "#111111"; }
      else { a.lineWidth = L.size * 0.14; a.strokeStyle = "rgba(0,0,0,.8)"; a.strokeText(w.t, 0, 0); a.fillStyle = "#ffffff"; }
      a.fillText(w.t, 0, 0); a.restore();
    });
  }, ["ثلاثة أشياء مهمة", "Three things matter"], { cam: function (e) { return 1 + 0.12 * ease(e.t / 0.3) * (1 - ease((e.t - e.d + 0.4) / 0.4)); } });
  var TR = {
    "Hook raksasa": ["Giant hook", "هوك عملاق"], "Huruf tinggi raksasa menghantam masuk, ikut omonganmu kata demi kata": ["Giant tall letters slam in, following your speech word by word", "حروف عملاقة تضرب الشاشة وتتبع كلامك كلمة كلمة"],
    "Hook elegan": ["Elegant hook", "هوك أنيق"], "Huruf serif miring muncul halus dari kabur, dengan sorot cahaya, ikut omonganmu": ["Italic serif drifts out of a blur with a light beam, following your speech", "خط أنيق يظهر بنعومة مع شعاع ضوء ويتبع كلامك"],
    "Hook blok": ["Block hook", "هوك الشرائط"], "Tulisan lebar di atas blok warna yang menyapu masuk, ikut omonganmu": ["Wide type on colour bars that wipe in, following your speech", "كلام عريض على شرائط ملونة يتبع كلامك"],
    "Hook tulisan tangan": ["Handwritten hook", "هوك بخط اليد"], "Seperti ditulis tangan, plus garis spidol di kata yang lagi diucapkan": ["Written by hand, with a marker line under the word being said", "كأنه مكتوب باليد، مع خط تحت الكلمة المنطوقة"],
    "Hook ketik": ["Typing hook", "هوك الكتابة"], "Diketik huruf demi huruf di jendela gelap, kursornya kedip, ikut omonganmu": ["Typed in a dark window with a blinking cursor, following your speech", "يُكتب داخل نافذة داكنة مع مؤشر يومض ويتبع كلامك"],
    "Hook tumpuk": ["Stacked hook", "هوك متراكم"], "Kata tebal menumpuk satu per baris, kata terbaru diberi kotak kuning, kamera ikut maju": ["Heavy words stack up, the newest in a yellow box, the camera steps in", "كلمات سميكة تتراكم، أحدثها في مربع أصفر، والكاميرا تقترب"]
  };
  window.__saFx = (window.__saFx || []).concat(FX);
  var be0 = window.__saBe; window.__saBe = function (Be) { if (be0) be0(Be); for (var k in TR) { if (Be.en) Be.en[k] = TR[k][0]; if (Be.ar) Be.ar[k] = TR[k][1]; } };
  load();
})();
