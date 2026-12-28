/* AI B-roll, one layer for every template and for Talk to cartoon: a cinematic cutaway (full screen, or the top or
   bottom half) that shows what is being said, at the moment it is said. Pictures come from Gemini (one call each, at most
   BR_MAX a clip, kept and reused); the studio's own 3D objects stand in when there is no picture, at no cost. */
(() => {
if (window.SWBR) return;
const BR_MAX = 6, BR_MODELS = ["gemini-3.1-flash-lite-image", "gemini-3.1-flash-image", "gemini-2.5-flash-image"];
const L = (ar, en) => (document.documentElement.lang === "en" ? en : ar);
/* one art direction per topic: [id, Arabic, English, accent, how its pictures look, words that give it away] */
const CATS = [
  ["history", "تاريخ", "History", "#c8913a", "aged parchment, antique maps, old manuscripts and artefacts, warm sepia with amber light", /تاريخ|قديم|زمان|حضار|دولة العثم|الأندلس|خليفة|ملوك|history|ancient|empire|century/gi],
  ["politics", "سياسة", "Politics", "#d0342c", "a lone podium, chess pieces, stacked newspapers, stone government halls, deep navy with red", /سياس|حكومة|انتخاب|رئيس|وزير|برلمان|حرب|politic|government|election|president/gi],
  ["finance", "مال", "Finance", "#d9a92e", "gold coins, banknotes, a vault, a growing stack as a physical object, deep green with gold", /مال|فلوس|ريال|دولار|استثمار|راتب|دين|ادخار|سهم|أسهم|ربح|money|invest|salary|saving|stock/gi],
  ["business", "أعمال", "Business", "#e8702a", "a desk at night, a handshake, a small shopfront, a meeting table, charcoal with warm orange", /مشروع|شركة|تجارة|عملاء|زبون|تسويق|مبيعات|موظف|إدارة|business|startup|customer|market|sales/gi],
  ["tech", "تقنية", "Tech", "#2bb8d6", "glowing screens, circuit boards, modern devices, server lights, dark blue with cyan", /تقني|برمج|ذكاء اصطناع|تطبيق|جوال|إنترنت|حاسوب|روبوت|tech|software|app|computer|robot| ai /gi],
  ["science", "علوم", "Science", "#2fc4a0", "laboratory glassware, a microscope, planets and deep space, cool teal light", /علمي|العلوم|تجربة|فضاء|كوكب|فيزياء|كيمياء|دراسة تقول|science|research|space|physics/gi],
  ["health", "صحة", "Health", "#4fbf6a", "fresh food, running shoes, a stethoscope, morning light, clean green tones", /صحة|صحي|مرض|طبيب|دكتور|رياضة|نوم|أكل|غذاء|قلب|health|doctor|sleep|food|exercise/gi],
  ["education", "تعليم", "Education", "#b57a44", "old books, a chalkboard, a library aisle, a desk lamp, warm brown", /مدرسة|جامعة|طالب|معلم|تعليم|اختبار|كتاب|درس|school|student|teacher|learn|study/gi],
  ["self", "تطوير الذات", "Self-improvement", "#f0a330", "a sunrise, a long staircase, a mountain path, an open journal, amber light", /نجاح|هدف|عادة|عادات|صبر|نجتهد|طموح|ثقة|خوف|فشل|success|habit|goal|discipline|confidence/gi],
  ["faith", "ديني", "Faith", "#d4af55", "a mosque silhouette, a prayer rug under a beam of light, prayer beads, a dawn sky, deep blue with gold; never depict God or any prophet", /الله|ربنا|ربي|صلاة|صليت|سجد|دعاء|قرآن|رمضان|مسجد|الفجر|allah|pray|quran|mosque/gi],
  ["other", "أخرى", "Other", "#c41e30", "one clear symbolic object, near-black background, black and white with one deep red accent", /$^/g],
];
const transcript = () => segsNow().map((s) => said(s) + " " + (s.en || "")).join(" ");
/* "let the AI listen": the topic whose words turn up most in what was said */
function catNow() {
  if (B.cat !== "auto") return CATS.find((c) => c[0] === B.cat);
  const all = " " + transcript() + " ";
  let best = CATS[CATS.length - 1], n = 0;
  for (const c of CATS) { const hits = (all.match(c[5]) || []).length; if (hits > n) { n = hits; best = c; } }
  return best;
}
const B = { on: false, cat: "auto", pos: "full", src: "ai", busy: false, note: "", calls: 0 };
const PICS = new Map(); /* what is described -> the finished picture, so it is never paid for twice */
const toonMode = () => !document.body.classList.contains("tplmode");
const segsNow = () => (toonMode() ? window.WADH?.SEGS : window.SWTPL?.S.segs) || [];
const said = (s) => String(s.text || s.ar || s.en || "");
const desc = (s) => String(s.broll || s.en || s.text || s.ar || "").trim();

/* which sentences get a picture: spread over the clip, never two on top of each other, the opening left to the speaker */
let planSig = "", planned = [];
function plan(segs) {
  const sig = segs.map((s) => s.start + ":" + s.end).join();
  if (sig === planSig && planned.every((p) => segs.includes(p.s))) return planned;
  planSig = sig; planned = [];
  if (!segs.length) return planned;
  const total = segs[segs.length - 1].end, pool = segs.filter((s, i) => s.end - s.start >= 1 && desc(s) && (i > 0 || total < 9));
  const want = Math.min(BR_MAX, pool.length, Math.max(1, Math.round(total / 7)));
  for (let k = 0; k < want; k++) {
    const ideal = (total * (k + 0.7)) / (want + 0.4);
    const free = pool.filter((s) => planned.every((p) => Math.abs(p.s.start - s.start) >= 4));
    if (!free.length) break;
    const s = free.reduce((a, b) => (Math.abs(b.start - ideal) < Math.abs(a.start - ideal) ? b : a));
    planned.push({ s, a: s.start + 0.1, b: Math.min(s.end, s.start + 3.8) });
  }
  return planned.sort((x, y) => x.a - y.a);
}

/* ---------- drawing: the look of the reference reels (spotlit scene, slow push, zoom-blur in and out, big key word) ---------- */
const clamp = (v) => Math.max(0, Math.min(1, v)), ease = (v) => 1 - Math.pow(1 - clamp(v), 3), back = (v) => { v = clamp(v) - 1; return 1 + 2.4 * v * v * v + 1.4 * v * v; };
const IN = 0.42, OUT = 0.3;
const picKey = (s) => (toonMode() ? "toon|" : "photo|") + catNow()[0] + "|" + desc(s);
const active = (t) => (B.on ? plan(segsNow()).find((p) => t >= p.a && t < p.b) : null);
/* how far the cutaway is in: 0 away, 1 settled */
const amount = (it, t) => Math.min(ease((t - it.a) / IN), ease((it.b - t) / OUT));
const objs = new WeakMap();
function objectsFor(s) {
  const key = said(s) + "|" + desc(s);
  let c = objs.get(s);
  if (!c || c.key !== key) {
    let ids = [...new Set([...window.SAEL.match(said(s)), ...window.SAEL.match(desc(s))].map((x) => x.id))].slice(0, 3);
    if (!ids.length) ids = [window.SAEL.IDS.includes("bulb") ? "bulb" : window.SAEL.IDS[0]];
    objs.set(s, (c = { key, ids }));
  }
  return c.ids;
}
let layer = null, soft = null;
/* the scene itself, on its own canvas at the size of the area it fills */
function scene(it, t, w, h, k) {
  layer ||= document.createElement("canvas");
  const lw = Math.round(w * k), lh = Math.round(h * k);
  if (layer.width !== lw || layer.height !== lh) { layer.width = lw; layer.height = lh; }
  const g = layer.getContext("2d");
  g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  const into = t - it.a, q = clamp(into / Math.max(1, it.b - it.a));
  const bg = g.createRadialGradient(w / 2, h * 0.45, 40, w / 2, h * 0.45, Math.max(w, h) * 0.75);
  bg.addColorStop(0, catNow()[3] + "55"); bg.addColorStop(1, "#08070a");
  g.fillStyle = "#08070a"; g.fillRect(0, 0, w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const pic = PICS.get(picKey(it.s));
  if (pic) {
    const z = Math.max(w / pic.width, h / pic.height) * (1.02 + 0.13 * q), pw = pic.width * z, ph = pic.height * z;
    g.drawImage(pic, (w - pw) / 2 + (Math.round(it.s.start) % 2 ? 1 : -1) * (q - 0.5) * 30, (h - ph) / 2, pw, ph);
  } else if (toonMode() && window.SAEL?.ready()) {
    /* no picture, in the cartoon: the studio's own objects, standing in the spotlight (never over real footage) */
    const ids = objectsFor(it.s), size = Math.min(h * 0.5, (w * 0.95) / Math.max(1.4, ids.length)) * (1 + 0.1 * q);
    g.fillStyle = "rgba(196,30,48,.9)"; g.beginPath(); g.arc(w / 2, h * 0.52, size * 0.62 * back(into / 0.5), 0, 7); g.fill();
    ids.forEach((id, i) => {
      const age = into - i * 0.18;
      if (age < 0) return;
      const main = !i, s = size * back(age / 0.45) * (main ? 1.15 : 0.62);
      const px = w / 2 + (main ? 0 : (i === 1 ? -1 : 1) * size * 0.78), py = h * (main ? 0.52 : 0.66) + Math.sin(age * 2.4 + i * 2) * 14;
      g.drawImage(window.SAEL.render3d(id, age, i % 2 ? -0.3 : 0.2), px - s / 2, py - s / 2, s, s);
    });
  }
  /* a beam of light from above, dust in it, and dark corners */
  g.globalCompositeOperation = "screen";
  const beam = g.createLinearGradient(0, 0, 0, h * 0.8); beam.addColorStop(0, "rgba(255,240,220,.26)"); beam.addColorStop(1, "rgba(255,240,220,0)");
  g.fillStyle = beam; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.58, 0); g.lineTo(w * 0.86, h * 0.8); g.lineTo(w * 0.14, h * 0.8); g.fill();
  g.fillStyle = "rgba(255,235,210,.4)";
  for (let i = 0; i < 46; i++) {
    const x = ((i * 397.3) % w) + Math.sin(t * 0.7 + i) * 18, y = (((i * 613.7) % h) - t * (14 + (i % 5) * 7)) % h;
    g.beginPath(); g.arc(x, y < 0 ? y + h : y, 1.2 + (i % 4) * 0.9, 0, 7); g.fill();
  }
  g.globalCompositeOperation = "source-over";
  const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.72);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.6)");
  g.fillStyle = v; g.fillRect(0, 0, w, h);
  return layer;
}
/* puts the cutaway on a frame: full screen, or half of it with a soft seam (no card, no border) */
function paintShot(g, t, it) {
  const cw = g.canvas.width, ch = g.canvas.height, k = cw / 1080, fw = 1080, fh = ch / k;
  const full = B.pos === "full", top = B.pos === "top", h = full ? fh : Math.round(fh * 0.5), y = full ? 0 : top ? 0 : fh - h;
  const into = t - it.a, left = it.b - t, p = amount(it, t), blur = Math.max(1 - ease(into / IN), 1 - ease(left / OUT));
  let img = scene(it, t, fw, h, k);
  if (!full) {
    soft ||= document.createElement("canvas");
    if (soft.width !== img.width || soft.height !== img.height) { soft.width = img.width; soft.height = img.height; }
    const s = soft.getContext("2d"), H = img.height, f = H * 0.16;
    s.globalCompositeOperation = "source-over"; s.clearRect(0, 0, img.width, H); s.drawImage(img, 0, 0);
    const m = s.createLinearGradient(0, top ? H : 0, 0, top ? H - f : f); m.addColorStop(0, "rgba(0,0,0,1)"); m.addColorStop(1, "rgba(0,0,0,0)");
    s.globalCompositeOperation = "destination-out"; s.fillStyle = m; s.fillRect(0, top ? H - f : 0, img.width, f);
    img = soft;
  }
  g.save();
  g.setTransform(k, 0, 0, k, 0, 0); g.filter = "none"; g.globalCompositeOperation = "source-over";
  const slide = full ? 0 : (1 - p) * (top ? -1 : 1) * h * 0.55;
  const put = (zoom, alpha) => { g.globalAlpha = alpha; g.drawImage(img, fw / 2 - (fw * zoom) / 2, y + h / 2 - (h * zoom) / 2 + slide, fw * zoom, h * zoom); };
  put(1 + blur * 0.35, clamp(p * 1.5));
  if (blur > 0.02) for (let i = 1; i <= 5; i++) put(1 + blur * (0.35 + i * 0.07), (p * 0.6) / (i + 1));
  /* a quick warm flash on the cut */
  if (full && into < 0.16) { g.globalAlpha = (1 - into / 0.16) * 0.35; g.fillStyle = "#ffe9d6"; g.fillRect(0, 0, fw, fh); }
  g.restore();
}
/* the words over the cutaway, for the templates (Talk to cartoon draws its own captions on top) */
function words(g, t, it, captions) {
  const s = it.s, all = said(s).split(/\s+/).filter(Boolean);
  if (!all.length) return;
  const cw = g.canvas.width, k = cw / 1080, fh = g.canvas.height / k;
  const kw = String(s.kw || s.kw_ar || ""), at = Math.max(0, all.findIndex((x) => kw && x.includes(kw)));
  const big = all[at], rest = all.filter((_, i) => i !== at), lead = rest.join(" ");
  /* over a picture the words keep clear of the subject; with no picture they are the subject */
  const bare = !PICS.get(picKey(s)), mid = B.pos === "full" ? 0.5 : B.pos === "top" ? 0.25 : 0.75;
  const cy = fh * (bare ? mid : B.pos === "full" ? 0.2 : B.pos === "top" ? 0.4 : 0.88);
  const into = t - it.a, out = clamp((it.b - t) / OUT);
  g.save();
  g.setTransform(k, 0, 0, k, 0, 0); g.direction = /[\u0600-\u06FF]/.test(big) ? "rtl" : "ltr"; g.textAlign = "center"; g.textBaseline = "middle";
  g.shadowColor = "rgba(0,0,0,.75)"; g.shadowBlur = 24; g.shadowOffsetY = 6;
  const line = (text, y, px, color, delay, font) => {
    const e = ease((into - delay) / 0.35);
    if (!text || e <= 0) return;
    g.font = `${px}px ${font}`;
    const fit = Math.min(1, 960 / g.measureText(text).width);
    g.font = `${px * fit}px ${font}`;
    g.globalAlpha = e * out; g.filter = e < 0.95 ? `blur(${(1 - e) * 14}px)` : "none"; g.fillStyle = color;
    g.fillText(text, 540, y + (1 - e) * 40);
  };
  line(captions ? lead : "", cy - 105, 58, "#ffffff", 0.1, "PiBold, SwLalezar, sans-serif");
  line(big, cy + 15, 168, "#ffffff", 0.24, "SwLalezar, PiBold, sans-serif");
  if (into > 0.45) { g.shadowColor = "transparent"; g.filter = "none"; g.globalAlpha = out; g.fillStyle = catNow()[3]; const w = 300 * ease((into - 0.45) / 0.35); g.fillRect(540 - w / 2, cy + 118, w, 12); }
  g.restore();
}
/* templates: the whole frame is drawn, then this goes on top */
function draw(g, t, captions) {
  const it = active(t);
  if (!it) return;
  paintShot(g, t, it);
  if (captions || !PICS.get(picKey(it.s))) words(g, t, it, captions);
}
/* Talk to cartoon: the cutaway sits between the 3D picture and the captions */
function under(g, t) { const it = active(t); if (it) paintShot(g, t, it); }
/* ...and with half a screen the camera moves the character into the other half */
function reframe(cam, t, w, h) {
  const it = active(t);
  if (!it || B.pos === "full") return;
  const dy = (B.pos === "top" ? -0.2 : 0.17) * amount(it, t), v = cam.view?.enabled ? cam.view : null;
  if (v) cam.setViewOffset(v.fullWidth, v.fullHeight, v.offsetX, v.offsetY + dy * v.height, v.width, v.height);
  else cam.setViewOffset(w, h, 0, dy * h, w, h);
  cam.updateProjectionMatrix();
}

/* ---------- pictures from Gemini, through the studio page ---------- */
const waits = new Map();
let rid = 0;
addEventListener("message", (e) => { const d = e.data || {}; if (d.type === "gk-fetch-res" && waits.has(d.id)) { const ok = waits.get(d.id); waits.delete(d.id); ok(d); } });
const post = (url, body) => new Promise((ok, no) => {
  const id = "br" + ++rid, timer = setTimeout(() => { waits.delete(id); no(new Error("timeout")); }, 110000);
  waits.set(id, (d) => { clearTimeout(timer); d.error ? no(new Error(d.error)) : ok(d); });
  parent.postMessage({ type: "gk-fetch", id, url, opts: { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } }, "*");
});
let good = null; /* the model that answered last, tried first from then on */
const ARAB = "Any people are Arabs from the Gulf in a Middle Eastern setting: men in a white thobe with a shemagh or ghutra, women in an abaya and hijab.";
async function picture(what, ref) {
  if (parent === window) throw new Error(L("افتح الصفحة من داخل الاستوديو", "open this page from inside the studio"));
  const look = ref
    ? `A frame from a stylised 3D cartoon. The attached image is the art style and character design to keep: the same simple rounded toy-like 3D shapes, the same cartoon faces with small dot eyes, the same materials and warm colours. Draw a NEW scene in exactly that style, never a photograph and never a realistic person. Cinematic: one clear subject, a single spotlight from above, darker surroundings.`
    : `A cinematic B-roll still in the style of a premium Arabic documentary reel: one clear symbolic object or subject, a single spotlight from above, dark background, shallow depth of field, photorealistic.`;
  const c = catNow(), art = ` The talk is about ${c[2]}. Art direction for this topic: ${c[4]}.`;
  const text = `${look}${art} The scene illustrates: "${what}". ${ARAB} Vertical framing with the subject in the middle and room around it. No text, letters, numbers, captions, logos, borders or watermarks anywhere in the image.`;
  const parts = [{ text }, ...(ref ? [{ inlineData: { mimeType: "image/jpeg", data: ref } }] : [])];
  let why = "";
  for (const m of good ? [good, ...BR_MODELS.filter((x) => x !== good)] : BR_MODELS) {
    for (const shaped of [true, false]) {
      const cfg = { responseModalities: ["TEXT", "IMAGE"], ...(shaped ? { imageConfig: { aspectRatio: "9:16" } } : {}) };
      B.calls++;
      const r = await post(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=`, { contents: [{ role: "user", parts }], generationConfig: cfg });
      if (r.status < 200 || r.status >= 300) { why = m + ": " + r.status; if (r.status === 400 && shaped) continue; break; }
      const part = (JSON.parse(r.text).candidates?.[0]?.content?.parts || []).find((p) => p.inlineData?.data);
      if (!part) { why = m + ": " + L("لا صورة", "no picture"); break; }
      const img = new Image(); img.src = `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`; await img.decode();
      good = m;
      return img;
    }
  }
  throw new Error(why || "Gemini");
}
function show() {
  const p = plan(segsNow())[0];
  if (!p) return;
  const t = p.a + 1;
  if (toonMode()) window.WADH?.seek(t); else window.SWTPL?.seek(t);
}
/* a still of the cartoon at that moment, without B-roll, so the picture comes back in the same style */
function reference(t) {
  const c = document.createElement("canvas"); c.width = 432; c.height = 768;
  const was = B.on;
  B.on = false;
  try { window.WADH.frame(t, c.width, c.height, c.getContext("2d")); return c.toDataURL("image/jpeg", 0.85).split(",")[1]; }
  catch (e) { console.warn("b-roll reference", e); return null; }
  finally { B.on = was; }
}
async function make() {
  if (B.busy) return;
  const items = plan(segsNow());
  if (!items.length) { B.note = L("ارفع مقطعاً ودع الذكاء يكتب الكلام أولاً", "Upload a clip and let the AI write the words first"); return ui(); }
  B.on = true; B.busy = true; B.note = "";
  try {
    window.THREE ||= await import("three").catch(() => null);
    if (B.src === "ai") {
      const need = [...new Map(items.map((p) => [picKey(p.s), p])).entries()].filter(([k]) => !PICS.has(k));
      for (let i = 0; i < need.length; i++) {
        const [key, item] = need[i];
        B.note = L("يرسم الصورة", "Making picture") + ` ${i + 1}/${need.length}…`; ui();
        try { PICS.set(key, await picture(desc(item.s), toonMode() ? reference(item.a) : null)); show(); }
        catch (e) {
          /* if the very first one fails, the rest would too: stop paying for tries and use the 3D objects */
          B.note = L("تعذّرت صور Gemini، فاستُعمل البديل المجاني", "Gemini pictures failed, using the free look") + " (" + (e?.message || e) + ")";
          if (!i) break;
        }
      }
    }
    if (!B.note || B.note.endsWith("…")) B.note = `${items.length} ` + L("مقاطع B-roll جاهزة", "B-roll shots ready");
  } finally { B.busy = false; ui(); show(); }
}

/* ---------- its little panel, under the step tabs (templates) or with the AI button (cartoon) ---------- */
const css = document.createElement("style");
css.textContent = `.swbr{margin-top:12px;padding:12px;border:1px solid #263345;border-radius:16px;background:#141b27;color:#e6eef8;font-size:13px;text-align:start}
.swbr b{display:block;font-size:14px;margin-bottom:8px}.swbr .r{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px}.swbr .r span{min-width:52px;color:#a3b8c9}
.swbr button{all:unset;box-sizing:border-box;cursor:pointer;padding:7px 12px;border-radius:999px;border:1px solid #2c3a50;background:#1b2434;font-weight:700}
.swbr button.on{background:#b5e636;border-color:#b5e636;color:#1b2800}.swbr button[disabled]{opacity:.5;cursor:default}.swbr small{display:block;margin-top:8px;color:#a3b8c9;line-height:1.6}`;
document.head.appendChild(css);
const box = document.createElement("div"); box.className = "swbr";
function ui() {
  const btn = (k, v, label) => `<button type="button" data-k="${k}" data-v="${v}" class="${B[k] === v ? "on" : ""}">${label}</button>`;
  const auto = B.cat === "auto" && segsNow().length ? " · " + L(catNow()[1], catNow()[2]) : "";
  box.innerHTML = `<b>🎬 ${L("لقطات B-roll تلقائية", "Automatic B-roll")}</b>
  <div class="r"><span>${L("الموضوع", "Topic")}</span>${btn("cat", "auto", L("خلّ الذكاء يسمع", "Let the AI listen") + auto)}${CATS.map((c) => btn("cat", c[0], L(c[1], c[2]))).join("")}</div>
  <div class="r"><span>${L("المكان", "Place")}</span>${btn("pos", "full", L("ملء الشاشة", "Full screen"))}${btn("pos", "top", L("فوق", "Top"))}${btn("pos", "bottom", L("تحت", "Bottom"))}</div>
  <div class="r"><span>${L("الصور", "Pictures")}</span>${btn("src", "ai", "Gemini")}${btn("src", "3d", toonMode() ? L("مجسّمات الاستوديو (مجاناً)", "Studio 3D (free)") : L("كلام سينمائي بلا صور (مجاناً)", "Cinematic words, no pictures (free)"))}</div>
  <div class="r"><button type="button" class="on" data-go ${B.busy ? "disabled" : ""}>✨ ${L("ركّب B-roll", "Add B-roll")}</button>${B.on && !B.busy ? `<button type="button" data-off>${L("إزالة", "Remove")}</button>` : ""}</div>
  <small>${B.note || L(`صورة لكل فكرة، ${BR_MAX} كحدّ أقصى للمقطع`, `One picture per idea, at most ${BR_MAX} a clip`)}</small>`;
}
box.addEventListener("click", (e) => {
  const el = e.target.closest("button");
  if (!el || el.disabled) return;
  if (el.hasAttribute("data-go")) return make();
  if (el.hasAttribute("data-off")) { B.on = false; B.note = ""; ui(); } else { B[el.dataset.k] = el.dataset.v; ui(); }
  show();
});
function mount() {
  const tabs = document.querySelector(".tpltabs"); /* templates: under the step tabs, on every step */
  if (!toonMode() && tabs) { if (tabs.nextSibling !== box) tabs.after(box); return; }
  const card = document.querySelector("#ai")?.closest(".card");
  if (card && box.parentElement !== card) card.appendChild(box);
}
new MutationObserver(() => { mount(); ui(); }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
new MutationObserver(() => { mount(); ui(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
let heard = "";
setInterval(() => { if (B.busy || B.cat !== "auto" || !segsNow().length) return; const c = catNow()[0]; if (c !== heard) { heard = c; ui(); } }, 1500);
ui(); mount(); setTimeout(mount, 1500); setTimeout(mount, 6000);
window.SWBR = { draw, under, reframe, active, plan: () => plan(segsNow()), state: B, pictures: PICS, make, mount };
})();
