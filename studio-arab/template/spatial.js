/* ---------- template 33: "spatial UI" (after the "Vision Spatial UI" After Effects project): frosted windows floating over the person's own video or photo, with a hand that taps them. Three screens: a photo carousel, a browser and a music player. Timing follows the original (window entrance, search button press, one card per step); the layout is rebuilt for 9:16. ---------- */
const PAL33 = [["#ffd23f", "#f0f0f0"], ["#ff6a3d", "#f4f4f4"], ["#61d7e7", "#eefcff"], ["#b5e636", "#f4fbe4"]];
const SP_AR = { Photos: "الصور", Favorite: "المفضلة", Album: "الألبوم", 2026: "٢٠٢٦", "Let's celebrate": "خلّنا نحتفل", Search: "بحث", "Trending video ideas for your brand": "أفكار رائجة لعلامتك", "yoursite.com": "yoursite.com", "Top Recommendation": "الأكثر ترشيحاً", "Just The Way": "على طريقتك", "Hendrick Markues - Dreamlounge": "هندريك - دريم لاونج", "Rap of Dead": "إيقاع الليل", "Hiltons Rex - Complect City": "ركس - المدينة", "Never Give Up": "لا تستسلم", "Jacks Wilson - FunkScoot": "جاكس - فانك" };
const spWord = (s) => (UI() === "en" ? s : SP_AR[s] ?? s);
const SP_SONGS = [["Just The Way", "Hendrick Markues - Dreamlounge"], ["Rap of Dead", "Hiltons Rex - Complect City"], ["Never Give Up", "Jacks Wilson - FunkScoot"]];
const SP_SKINS = ["#e8b894", "#c68a63", "#8a5a3c", "#f5f5f7"];
const SP_SCREENS = () => [T("الصور", "Photos"), T("المتصفح", "Browser"), T("الموسيقى", "Music")];
const spScreen = (pi) => (S.sp.screen >= 0 ? S.sp.screen : pi % 3);
const spPageAt = (t) => { const P = pages(); const i = P.findIndex((p) => t >= p.a && t < p.b); return i < 0 ? P.length - 1 : i; };

/* ---- where the hand taps: the same plan drives the picture, the hand and the click sounds ---- */
const spPlanOf = (pi) => {
  const p = pages()[pi], len = p.b - p.a, d = spScreen(pi), every = S.sp.every, taps = [];
  const leave = S.sp.screen < 0 && pi < pages().length - 1;
  let n = 0;
  for (let t = 2; t < len - (leave ? 1.3 : 0.6); t += every, n++) {
    if (d === 0) taps.push({ t, x: 935, y: 930, act: "next" });
    else if (d === 1) taps.push(n % 2 ? { t, x: 540, y: 850, act: "next" } : { t, x: 885, y: 1432, act: "search" });
    else { const c = (n + 1) % 3; taps.push({ t, x: 195 + c * 345, y: 1185, act: "pick", c }); }
  }
  if (leave) taps.push({ t: len - 0.55, x: [430, 540, 650][spScreen(pi + 1)], y: 1655, act: "leave" });
  return taps;
};
function spTapTimes() { return pages().flatMap((p, i) => spPlanOf(i).map((q) => p.a + q.t)); }

/* ---- the background and its frosted copy ---- */
const spSmall = document.createElement("canvas"), spMid = document.createElement("canvas");
spSmall.width = 45; spSmall.height = 80; spMid.width = 180; spMid.height = 320;
let spRoomC = null;
/* a quiet studio room, drawn here: wall, arch with curtain folds, two lamps, a plant and a table */
function spRoom() {
  if (spRoomC) return spRoomC;
  const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  const fill = (s) => { g.fillStyle = s; }, grad = (x0, y0, x1, y1, a, b) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
  const disc = (x, y, r, s) => { fill(s); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  fill(grad(0, 0, W, H, "#55575a", "#26272a")); g.fillRect(0, 0, W, H);
  g.save(); g.beginPath(); g.moveTo(610, 1600); g.lineTo(610, 420); g.arc(830, 420, 220, Math.PI, 0); g.lineTo(1050, 1600); g.closePath(); g.clip();
  fill("#131416"); g.fillRect(610, 180, 440, 1440);
  for (let x = 610; x < 1050; x += 55) { fill(grad(x, 0, x + 55, 0, "#3c3e42", "#101113")); g.fillRect(x, 180, 55, 1440); }
  g.restore();
  for (const [x, y] of [[170, 260], [430, 200]]) { g.strokeStyle = "#0e0f10"; g.lineWidth = 6; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, y); g.stroke(); const q = g.createRadialGradient(x - 18, y + 30, 6, x, y + 52, 62); q.addColorStop(0, "#fffaf0"); q.addColorStop(1, "#b9b5ad"); disc(x, y + 52, 60, q); }
  fill(grad(0, 1560, 0, H, "#8d8c8a", "#4a4a49")); g.fillRect(0, 1600, W, H - 1600);
  fill("#1b1c1e"); g.beginPath(); g.moveTo(860, 1370); g.lineTo(1030, 1370); g.lineTo(1000, 1610); g.lineTo(890, 1610); g.closePath(); g.fill();
  for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + (i - 13) * 0.14, len = 260 + 120 * Math.sin(i * 7.3); g.save(); g.translate(945, 1375); g.rotate(a); fill(i % 2 ? "#35502f" : "#4a6b3c"); g.beginPath(); g.ellipse(len * 0.55, 0, len * 0.5, 13, 0, 0, 7); g.fill(); g.restore(); }
  fill("#101113"); g.beginPath(); g.ellipse(120, 1430, 250, 42, 0, 0, 7); g.fill(); g.fillRect(105, 1430, 24, 330);
  disc(175, 1360, 46, "#6b5a4a"); fill("#4a6b3c"); for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(175 + (i - 3) * 15, 1295 - (3 - Math.abs(i - 3)) * 12, 8, 32, (i - 3) * 0.3, 0, 7); g.fill(); }
  const v = g.createRadialGradient(W / 2, H * 0.45, 300, W / 2, H / 2, 1300); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.45)"); fill(v); g.fillRect(0, 0, W, H);
  return (spRoomC = c);
}
function spBackdrop(g, t, src) {
  const own_ = S.slots["32:bg"], clip = S.sp.bg === "clip" && S.main?.video ? S.main : null, z = 1.04 + 0.04 * Math.sin(t / 9);
  if (own_ || clip) slot(g, "bg", clip || own_, 0, 0, W, H, ZOOM[0], z);
  else { g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.drawImage(spRoom(), -W / 2, -H / 2); g.restore(); }
  if (S.sp.dim) { g.fillStyle = `rgba(0,0,0,${S.sp.dim / 100})`; g.fillRect(0, 0, W, H); }
  const s = spSmall.getContext("2d"), m = spMid.getContext("2d"), c = g.canvas;
  s.imageSmoothingQuality = m.imageSmoothingQuality = "high";
  m.drawImage(c, 0, 0, c.width, c.height, 0, 0, 180, 320); s.drawImage(spMid, 0, 0, 45, 80); m.drawImage(spSmall, 0, 0, 180, 320);
}
/* a pane of frosted glass: the blurred background, a white wash, a bright upper edge and a light that sweeps across */
function spGlass(g, x, y, w, h, r, t, base, wash = 0.13) {
  g.save(); g.shadowColor = "rgba(0,0,0,.45)"; g.shadowBlur = 50; g.shadowOffsetY = 22; g.fillStyle = "rgba(20,20,22,.35)"; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.restore();
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip();
  g.save(); g.setTransform(base); g.imageSmoothingQuality = "high"; g.drawImage(spMid, 0, 0, W, H); g.restore();
  g.fillStyle = `rgba(255,255,255,${wash})`; g.fillRect(x, y, w, h);
  const sx = x - 400 + ((t * 260) % (w + 1400)), q = g.createLinearGradient(sx, y, sx + 260, y + 140); q.addColorStop(0, "rgba(255,255,255,0)"); q.addColorStop(0.5, "rgba(255,255,255,.10)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(x, y, w, h);
  g.restore();
  const e = g.createLinearGradient(x, y, x + w * 0.35, y + h); e.addColorStop(0, "rgba(255,255,255,.75)"); e.addColorStop(0.35, "rgba(255,255,255,.12)"); e.addColorStop(1, "rgba(255,255,255,.32)");
  g.strokeStyle = e; g.lineWidth = 2.5; g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke();
}
/* a fixed word the person can tap and change; after At it arrives letter by letter from above */
function spText(g, word, x, y, px, o = {}) {
  const w = own(word), shown = w.str, rtl = rtlOf(shown), size = px * w.k, max = o.max || 900;
  g.save(); g.font = `${o.weight || 500} ${size}px "Poppins","IBM Plex Sans Arabic",sans-serif`; g.textBaseline = "alphabetic"; g.direction = rtl ? "rtl" : "ltr";
  const full = g.measureText(shown).width, k = Math.min(1, max / Math.max(1, full)), wide = full * k, left = o.align === "center" ? x - wide / 2 : o.align === "right" ? x - wide : x;
  g.translate(left, y); g.scale(k, k); g.textAlign = "left"; g.fillStyle = o.color || S.pals[32][1];
  hold(g, w.key);
  const seen = o.at === undefined ? 1 : clamp(o.at / 0.9);
  if (seen >= 1) g.fillText(shown, 0, 0);
  else if (rtl) { g.globalAlpha *= seen; g.fillText(shown, 0, -7 * (1 - seen)); }
  else { let before = ""; [...shown].forEach((ch, i, a) => { const u = ez(clamp(seen * (a.length + 3) - i) ); if (u > 0) { g.save(); g.globalAlpha *= u; g.fillText(ch, g.measureText(before).width, -7 * (1 - u)); g.restore(); } before += ch; }); }
  release(g); reg(g, w.key, 0, -size * 0.9, full, size * 1.2); g.restore();
}

/* ---- picture boxes ---- */
const spBlank = new Map();
function spEmpty(i, w, h) {
  const accent = S.pals[32][0], key = accent + i + "x" + w + "x" + h + UI(); let m = spBlank.get(key);
  if (!m) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d");
    x.fillStyle = accent; x.fillRect(0, 0, w, h); x.fillStyle = `rgba(0,0,0,${[0, 0.14, 0.07, 0.2][i % 4]})`; x.fillRect(0, 0, w, h);
    x.fillStyle = "#1c1c1e"; x.textAlign = "center"; x.font = `700 ${Math.round(Math.min(w, h) * 0.09)}px "Poppins","IBM Plex Sans Arabic",sans-serif`;
    x.fillText(T("صورة أو فيديو", "PHOTO & VIDEO"), w / 2, h / 2); x.fillText(String(i + 1), w / 2, h / 2 + Math.min(w, h) * 0.16);
    spBlank.set(key, (m = { el: c, video: false }));
  }
  return m;
}
/* an upload of its own in this box, else the person's clips in turn, else a numbered card */
function spPhoto(g, key, i, x, y, w, h, r) {
  const mine = sources().filter((m) => m !== demoM && !(S.sp.bg === "clip" && m === S.main));
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip();
  slot(g, key, mine.length ? mine[i % mine.length] : spEmpty(i, Math.round(w), Math.round(h)), x, y, w, h, ZOOM[0], 1);
  g.restore();
}

/* ---- the three screens ---- */
const spSince = (taps, t, act) => taps.filter((q) => q.act === act && q.t <= t);
function spPhotos(g, E) {
  const { t, taps, base } = E, done = spSince(taps, t, "next"), last = done[done.length - 1];
  const at = done.length - 1 + (last ? ez((t - last.t) / 0.55) : 1);
  spGlass(g, 40, 330, 1000, 1210, 44, t, base);
  spGlass(g, 150, 370, 780, 96, 48, t, base, 0.1);
  const mark = 280 + 260 * ez(t / 1);
  g.fillStyle = "rgba(20,20,22,.42)"; g.beginPath(); g.roundRect(mark - 115, 380, 230, 76, 38); g.fill();
  ["Photos", "Favorite", "Album"].forEach((w, i) => spText(g, w, 280 + i * 260, 430, 34, { align: "center", max: 220 }));
  const where = (o) => { const a = Math.abs(o), s = Math.sign(o), x = [0, 395, 560, 640], k = [1, 0.74, 0.55, 0.4], i = Math.min(2, Math.floor(a)), f = Math.min(1, a - i); return { x: 540 + s * (x[i] + (x[i + 1] - x[i]) * f), k: k[i] + (k[i + 1] - k[i]) * f }; };
  g.save(); g.beginPath(); g.roundRect(40, 480, 1000, 1000, 30); g.clip();
  const cards = [];
  for (let c = Math.floor(at) - 3; c <= Math.ceil(at) + 3; c++) cards.push(c);
  cards.sort((a, b) => Math.abs(b - at) - Math.abs(a - at));
  for (const c of cards) {
    const o = c - at; if (Math.abs(o) > 2.6) continue;
    const n = ((c % 8) + 8) % 8, q = where(o), appear = back((t - 0.2 - Math.abs(o) * 0.12) / 0.7);
    if (appear <= 0) continue;
    g.save(); g.translate(q.x, 930); g.scale(q.k * appear, q.k * appear);
    g.save(); g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 40; g.shadowOffsetY = 20; g.fillStyle = "#1a1a1c"; g.beginPath(); g.roundRect(-270, -362, 540, 724, 44); g.fill(); g.restore();
    spPhoto(g, "g" + n, n, -270, -362, 540, 724, 44);
    const shade = g.createLinearGradient(0, 130, 0, 362); shade.addColorStop(0, "rgba(0,0,0,0)"); shade.addColorStop(1, "rgba(0,0,0,.65)"); g.fillStyle = shade; g.beginPath(); g.roundRect(-270, 100, 540, 262, [0, 0, 44, 44]); g.fill();
    if (Math.abs(o) < 0.5) { spText(g, "2026", -232, 282, 56, { weight: 700, color: "#fff", max: 460 }); spText(g, "Let's celebrate", -232, 326, 30, { color: "#fff", max: 460 }); }
    g.restore();
  }
  g.restore();
  const n = ((Math.round(at) % 8) + 8) % 8;
  for (let i = 0; i < 8; i++) { g.fillStyle = i === n ? S.pals[32][0] : "rgba(255,255,255,.4)"; g.beginPath(); g.roundRect(428 + i * 30 - (i > n ? 0 : i === n ? 0 : 0), 1488, i === n ? 26 : 12, 12, 6); g.fill(); }
}
function spBrowser(g, E) {
  const { t, taps, base } = E, done = spSince(taps, t, "next"), last = done[done.length - 1], u = last ? ez((t - last.t) / 0.5) : 1, n = done.length % 4, prev = (done.length + 3) % 4;
  const press = spSince(taps, t, "search").pop(), bounce = (at) => (at >= 0 && at < 0.43 ? 1 - 0.1 * Math.sin((Math.PI * at) / 0.43) : 1);
  const b = press ? bounce(t - press.t) : bounce(t - 1.17);
  spGlass(g, 40, 330, 1000, 1210, 44, t, base);
  ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(92 + i * 38, 397, 12, 0, 7); g.fill(); });
  spGlass(g, 230, 366, 620, 64, 32, t, base, 0.1);
  spText(g, "yoursite.com", 540, 408, 28, { align: "center", max: 540, at: t - 0.3 });
  g.save(); g.beginPath(); g.roundRect(70, 465, 940, 860, 30); g.clip();
  if (u < 1) spPhoto(g, "w" + prev, prev, 70 - 940 * u, 465, 940, 860, 0);
  spPhoto(g, "w" + n, n, 70 + 940 * (1 - u), 465, 940, 860, 0);
  g.restore();
  spGlass(g, 70, 1385, 940, 96, 48, t, base, 0.14);
  g.strokeStyle = S.pals[32][1]; g.lineWidth = 5; g.beginPath(); g.arc(122, 1430, 15, 0, 7); g.moveTo(133, 1441); g.lineTo(146, 1454); g.stroke();
  spText(g, "Trending video ideas for your brand", 170, 1444, 30, { max: 590, at: t - 0.2 });
  g.save(); g.translate(885, 1433); g.scale(b, b); g.fillStyle = S.pals[32][0]; g.beginPath(); g.roundRect(-105, -38, 210, 76, 38); g.fill(); spText(g, "Search", 0, 12, 32, { align: "center", color: "#1c1c1e", weight: 700, max: 170 }); g.restore();
}
function spMusic(g, E) {
  const { t, taps, base } = E, done = spSince(taps, t, "pick"), last = done[done.length - 1], sel = last ? last.c : 0, was = done.length > 1 ? done[done.length - 2].c : 0, u = last ? ez((t - last.t) / 0.45) : 1;
  spGlass(g, 40, 300, 1000, 1140, 44, t, base);
  spText(g, "Top Recommendation", 540, 372, 34, { align: "center", at: t - 0.37 });
  const big = back((t - 0.25) / 0.7);
  if (big > 0) {
    g.save(); g.translate(540, 705); g.scale(big, big); g.beginPath(); g.roundRect(-300, -300, 600, 600, 40); g.clip();
    if (u < 1) spPhoto(g, "m" + was, was, -300, -300, 600, 600, 0);
    g.globalAlpha *= u; spPhoto(g, "m" + sel, sel, -300 * (1 + 0.08 * (1 - u)), -300 * (1 + 0.08 * (1 - u)), 600 * (1 + 0.08 * (1 - u)), 600 * (1 + 0.08 * (1 - u)), 0); g.restore();
  }
  SP_SONGS.forEach(([name, who], i) => {
    const x = 195 + i * 345, a = clamp((t - 0.27 - i * 0.33) / 0.45), k = 1 + 0.07 * (i === sel ? u : i === was ? 1 - u : 0);
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.translate(x, 1185 + 13 * (1 - ez(a))); g.scale(k, k);
    spPhoto(g, "m" + i, i, -145, -145, 290, 290, 30);
    if (i === sel) { g.strokeStyle = S.pals[32][0]; g.lineWidth = 7; g.beginPath(); g.roundRect(-149, -149, 298, 298, 33); g.stroke(); }
    g.restore();
    spText(g, name, x, 1368 + 13 * (1 - ez(a)), 28, { align: "center", color: "#fff", weight: 700, max: 300, at: t - 0.5 - i * 0.2 });
    spText(g, who, x, 1403, 20, { align: "center", color: "rgba(255,255,255,.75)", max: 300, at: t - 1 - i * 0.2 });
  });
  spGlass(g, 70, 1468, 940, 116, 58, t, base);
  g.save(); g.beginPath(); g.roundRect(100, 1482, 88, 88, 18); g.clip(); spPhoto(g, "m" + sel, sel, 100, 1482, 88, 88, 0); g.restore();
  spText(g, SP_SONGS[sel][0], 210, 1520, 28, { color: "#fff", weight: 700, max: 420 });
  spText(g, SP_SONGS[sel][1], 210, 1556, 20, { color: "rgba(255,255,255,.75)", max: 420 });
  g.fillStyle = S.pals[32][0];
  const tri = (x, d) => { g.beginPath(); g.moveTo(x, 1508); g.lineTo(x + 28 * d, 1526); g.lineTo(x, 1544); g.closePath(); g.fill(); };
  tri(750, -1); tri(770, -1); g.fillRect(825, 1507, 11, 38); g.fillRect(847, 1507, 11, 38); tri(912, 1); tri(932, 1);
  g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(210, 1570, 500, 4); g.fillStyle = S.pals[32][0]; g.fillRect(210, 1570, 500 * ((t / 30) % 1), 4);
}
/* the row under the window: home (photos), search (browser), note (music); the lit one slides to the screen in view */
function spDock(g, E, d) {
  const { t, taps, base } = E, leave = taps.find((q) => q.act === "leave" && q.t <= t), xs = [430, 540, 650];
  spGlass(g, 360, 1610, 360, 92, 46, t, base);
  const from = xs[d], x = leave ? from + (leave.x - from) * ez((t - leave.t) / 0.3) : from;
  g.fillStyle = "rgba(255,255,255,.3)"; g.beginPath(); g.arc(x, 1656, 36, 0, 7); g.fill();
  g.strokeStyle = g.fillStyle = S.pals[32][1]; g.lineWidth = 5; g.lineCap = g.lineJoin = "round";
  g.beginPath(); g.moveTo(412, 1656); g.lineTo(430, 1640); g.lineTo(448, 1656); g.moveTo(418, 1654); g.lineTo(418, 1672); g.lineTo(442, 1672); g.lineTo(442, 1654); g.stroke();
  g.beginPath(); g.arc(537, 1652, 13, 0, 7); g.moveTo(547, 1662); g.lineTo(557, 1672); g.stroke();
  g.beginPath(); g.moveTo(644, 1668); g.lineTo(644, 1640); g.lineTo(666, 1636); g.lineTo(666, 1664); g.stroke(); g.beginPath(); g.arc(637, 1669, 8, 0, 7); g.arc(659, 1665, 8, 0, 7); g.fill();
}

/* ---- the hand ---- */
function spHandAt(taps, t) {
  const rest = [1100, 2500]; /* below the frame even when the windows are drawn small */
  let from = rest, start = 1;
  for (const q of taps) {
    const arrive = q.t - 0.08, set = Math.max(start, arrive - 0.6);
    if (t < arrive) { const u = ez((t - set) / Math.max(0.1, arrive - set)); return { x: from[0] + (q.x - from[0]) * u, y: from[1] + (q.y - from[1]) * u + Math.sin(Math.PI * u) * 50, q: null }; }
    if (t < q.t + 0.45) return { x: q.x, y: q.y, q };
    from = [q.x + 70, q.y + 110]; start = q.t + 0.45;
    const nx = taps[taps.indexOf(q) + 1];
    if (!nx || t < start) { const u = ez((t - start) / 0.4); return { x: q.x + 70 * u, y: q.y + 110 * u, q: null }; }
  }
  return { x: from[0], y: from[1], q: null };
}
/* a pointing hand with the tip of its first finger at 0,0 */
function spHandShape(g, skin) {
  g.fillStyle = skin; g.strokeStyle = "rgba(30,18,12,.55)"; g.lineWidth = 4; g.lineJoin = "round";
  const part = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke(); };
  g.beginPath(); g.moveTo(-18, 300); g.lineTo(-34, 520); g.lineTo(152, 520); g.lineTo(140, 290); g.closePath(); g.fill(); g.stroke();
  /* the sleeve runs on past the edge of the frame, so the arm never ends in mid-air */
  g.fillStyle = "#f3f1ec"; g.beginPath(); g.moveTo(-52, 462); g.lineTo(170, 462); g.lineTo(290, 2600); g.lineTo(-150, 2600); g.closePath(); g.fill(); g.stroke(); g.fillStyle = skin;
  part(94, 138, 52, 130, 26); part(56, 122, 54, 140, 27); part(20, 108, 54, 150, 27);
  part(-32, -8, 62, 230, 31);
  g.beginPath(); g.moveTo(-32, 170); g.bezierCurveTo(-60, 150, -100, 148, -106, 178); g.bezierCurveTo(-112, 205, -74, 236, -50, 280); g.bezierCurveTo(-30, 322, 20, 340, 70, 334); g.bezierCurveTo(132, 326, 150, 282, 146, 215); g.lineTo(30, 205); g.lineTo(30, 165); g.lineTo(-30, 165); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-32, 170); g.bezierCurveTo(-60, 150, -100, 148, -106, 178); g.bezierCurveTo(-112, 205, -74, 236, -50, 280); g.bezierCurveTo(-30, 322, 20, 340, 70, 334); g.bezierCurveTo(132, 326, 150, 282, 146, 215); g.stroke();
  g.fillStyle = "rgba(255,255,255,.4)"; g.beginPath(); g.roundRect(-17, 2, 32, 40, 15); g.fill();
}
function spHand(g, E) {
  const { t, taps } = E; if (!S.sp.hand) return;
  const h = spHandAt(taps, t), since = h.q ? t - h.q.t : -1, down = since > -0.08 && since < 0.22 ? Math.sin((Math.PI * (since + 0.08)) / 0.3) : 0;
  for (const q of taps) { const a = t - q.t; if (a < 0 || a > 0.5) continue; const u = out(a / 0.5); g.strokeStyle = `rgba(255,255,255,${1 - u})`; g.lineWidth = 8 * (1 - u) + 2; g.beginPath(); g.arc(q.x, q.y, 18 + 90 * u, 0, 7); g.stroke(); g.fillStyle = `rgba(255,255,255,${0.35 * (1 - u)})`; g.beginPath(); g.arc(q.x, q.y, 18 + 40 * u, 0, 7); g.fill(); }
  g.save(); g.translate(h.x, h.y + 6 * down); g.rotate(-0.32); const k = S.sp.size * (1 - 0.08 * down); g.scale(k, k);
  g.shadowColor = "rgba(0,0,0,.4)"; g.shadowBlur = 30 * (1 - down * 0.6); g.shadowOffsetX = 18 * (1 - down * 0.7); g.shadowOffsetY = 26 * (1 - down * 0.7);
  const mine = S.slots["32:hand"];
  if (mine) { const w = 300, m = mine.el, hh = (w * (m.videoHeight || m.height)) / (m.videoWidth || m.width); g.rotate(0.32); g.drawImage(m, -w / 2, 0, w, hh); }
  else spHandShape(g, SP_SKINS[S.sp.skin]);
  g.restore();
}

function spatialPages(g, t) {
  const P = pages(), pi = spPageAt(t), p = P[pi], at = t - p.a, d = spScreen(pi), s = segAt(t);
  g.save(); const base = new DOMMatrix([g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0]); g.setTransform(base);
  g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
  spBackdrop(g, t, s);
  const E = { t: at, taps: spPlanOf(pi), base };
  /* the window arrives a little close and settles (the original's 120% to 100% over two seconds), then drifts in slowly */
  const gone = pi < P.length - 1 ? ez((at - (p.b - p.a - 0.3)) / 0.3) : 0, in_ = ez(at / 0.45);
  const k = (1 + 0.14 * (1 - ez(at / 1.97)) + 0.018 * clamp(at / 9)) * (1 - 0.08 * gone);
  g.save(); g.globalAlpha = Math.min(in_, 1 - gone); g.translate(540, 960); g.scale(k * S.sp.ui, k * S.sp.ui); g.rotate(Math.sin(at * 0.5) * 0.004); g.translate(-540, -960 + 40 * (1 - out(at / 0.8)));
  [spPhotos, spBrowser, spMusic][d](g, E);
  spDock(g, E, d);
  spHand(g, E);
  g.restore();
  g.setTransform(base);
  if (s && !S.capOff) { g.fillStyle = "rgba(10,10,14,.82)"; g.beginPath(); g.roundRect(60, 1730, 960, 165, 34); g.fill(); caption(g, s, t, [90, 1740, 900, 145, 58], ["#ffffff", S.pals[32][0]]); }
  if (S.logoOn && S.logo) { const f = Math.min(220 / S.logo.width, 90 / S.logo.height), lw = S.logo.width * f, lh = S.logo.height * f; g.drawImage(S.logo, (W - lw) / 2, 120, lw, lh); }
  g.restore();
}
function spLook() {
  const v = S.sp, pal = S.pals[32];
  const chip = (attr, val, on, label) => `<button class="btn ${on ? "pri" : ""}" data-sp="${attr}" data-v="${val}">${label}</button>`;
  const box = (key, label) => `<label class="btn">${S.slots[key] ? "✓ " : "⬆️ "}${label}<input type="file" data-box="${key}" accept="image/*,video/*" hidden></label>`;
  const shown = v.screen >= 0 ? v.screen : spScreen(spPageAt(S.t));
  const boxes = [[["g0", 1], ["g1", 2], ["g2", 3], ["g3", 4], ["g4", 5], ["g5", 6], ["g6", 7], ["g7", 8]], [["w0", 1], ["w1", 2], ["w2", 3], ["w3", 4]], [["m0", 1], ["m1", 2], ["m2", 3]]][shown];
  return `<h2>${T("الشاشة", "Screen")}</h2><div class="tplrow">${chip("screen", -1, v.screen < 0, T("الثلاث بالتناوب", "All three in turn"))}${SP_SCREENS().map((n, i) => chip("screen", i, v.screen === i, n)).join("")}</div>
  <h2 style="margin-top:14px">${T("الخلفية (صورة أو فيديو)", "Background (photo or video)")}</h2><div class="tplrow">${chip("bg", "room", v.bg === "room" && !S.slots["32:bg"], T("الغرفة الجاهزة", "Built-in room"))}${S.main?.video ? chip("bg", "clip", v.bg === "clip", T("مقطعي", "My clip")) : ""}${box("32:bg", T("صورة أو فيديو للخلفية", "Background photo or video"))}</div>
  <div class="tplrow" style="margin-top:8px"><label class="mu">${T("تعتيم الخلفية", "Darken the background")} <input type="range" data-spr="dim" min="0" max="60" value="${v.dim}"></label></div>
  <h2 style="margin-top:14px">${T("محتوى", "Pictures in")} ${SP_SCREENS()[shown]}</h2><div class="tplrow">${boxes.map(([k, n]) => box("32:" + k, n)).join("")}</div>
  <h2 style="margin-top:14px">${T("حجم الشاشة العائمة", "Size of the floating window")}</h2><div class="tplrow"><input type="range" data-spr="ui" min="0.5" max="1" step="0.01" value="${v.ui}" aria-label="${T("الحجم", "Size")}"></div>
  <h2 style="margin-top:14px">${T("اليد والضغط", "Hand and taps")}</h2><div class="tplrow"><label class="mu"><input type="checkbox" data-spc="hand" ${v.hand ? "checked" : ""}> ${T("إظهار اليد", "Show the hand")}</label>${SP_SKINS.map((c, i) => `<button type="button" data-sp="skin" data-v="${i}" aria-label="${c}" style="width:34px;height:34px;border-radius:50%;background:${c};border:${v.skin === i && !S.slots["32:hand"] ? "3px solid #38bdf8" : "1px solid #0006"};cursor:pointer"></button>`).join("")}${box("32:hand", T("صورة يدك (PNG شفاف، الإصبع للأعلى)", "Your own hand (see-through PNG, finger up)"))}</div>
  <div class="tplrow" style="margin-top:8px"><label class="mu">${T("حجم اليد", "Hand size")} <input type="range" data-spr="size" min="0.6" max="1.4" step="0.05" value="${v.size}"></label><label class="mu">${T("ثوانٍ بين كل ضغطتين", "Seconds between taps")} <input type="range" data-spr="every" min="1.2" max="4" step="0.1" value="${v.every}"></label></div>
  <h2 style="margin-top:14px">${T("اللون", "Colour")}</h2><div class="tplrow">${PAL33.map((c, i) => `<button class="tplpal ${c[0] === pal[0] ? "on" : ""}" data-p="${i}">${c.map((x) => `<i style="background:${x}"></i>`).join("")}</button>`).join("")}<label class="mu"><input type="color" data-c="0" value="${pal[0]}"> ${T("لون مميز", "Accent")}</label><label class="mu"><input type="color" data-c="1" value="${pal[1]}"> ${T("نص", "Text")}</label></div>
  <div class="mu" style="margin-top:10px">${T("اضغط على أي صورة في الفيديو لاستبدالها، أو على أي كلمة لتغييرها.", "Tap any picture on the video to replace it, or any word to change it.")}</div>
  <div class="tplrow" style="margin-top:10px"><label class="mu"><input type="checkbox" data-a="logoOn" ${S.logoOn ? "checked" : ""}> ${T("إظهار شعارك", "Show your logo")}</label><label class="btn">${T("شعارك", "Your logo")}<input type="file" data-a="logo" accept="image/*" hidden></label></div>`;
}
let spFontP = null;
function spFonts() {
  const face = (w, sub, range, font = "poppins") => new FontFace("Poppins", `url(https://cdn.jsdelivr.net/npm/@fontsource/${font}@5/files/${font}-${sub}-${w}-normal.woff2)`, { weight: String(w), unicodeRange: range }).load().then((f) => document.fonts.add(f));
  const la = "U+0000-00FF,U+2000-206F";
  return (spFontP ||= Promise.all([fonts(), face(500, "latin", la), face(700, "latin", la)]).catch((e) => { spFontP = null; console.warn("spatial fonts", e); }));
}
