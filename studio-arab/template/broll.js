/* AI B-roll, one layer for every template and for Talk to cartoon: a card at the top or bottom of the frame that
   shows a picture of what is being said, at the moment it is said. Pictures come from Gemini (one call each, at most
   BR_MAX a clip, kept and reused); the studio's own 3D objects stand in when there is no picture, at no cost. */
(() => {
if (window.SWBR) return;
const BR_MAX = 6, BR_MODELS = ["gemini-3.1-flash-lite-image", "gemini-3.1-flash-image", "gemini-2.5-flash-image"];
const L = (ar, en) => (document.documentElement.lang === "en" ? en : ar);
const B = { on: false, pos: "top", src: "ai", busy: false, note: "", calls: 0 };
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

/* ---------- drawing ---------- */
const clamp = (v) => Math.max(0, Math.min(1, v)), ease = (v) => 1 - Math.pow(1 - clamp(v), 3), back = (v) => { v = clamp(v) - 1; return 1 + 2.4 * v * v * v + 1.4 * v * v; };
const objs = new WeakMap();
function objectsFor(s) {
  const key = said(s) + "|" + desc(s);
  let c = objs.get(s);
  if (!c || c.key !== key) {
    let ids = [...new Set([...window.SAEL.match(said(s)), ...window.SAEL.match(desc(s))].map((x) => x.id))].slice(0, 3);
    if (!ids.length) ids = ["bulb", "star", "idea"].filter((i) => window.SAEL.IDS.includes(i)).slice(0, 1);
    if (!ids.length) ids = [window.SAEL.IDS[0]];
    objs.set(s, (c = { key, ids }));
  }
  return c.ids;
}
function draw(g, t) {
  if (!B.on) return;
  const it = plan(segsNow()).find((p) => t >= p.a && t < p.b);
  if (!it) return;
  const cw = g.canvas.width, ch = g.canvas.height, wide = cw > ch;
  const k = (wide ? ch : cw) / 1080, fw = cw / k, fh = ch / k;
  const w = wide ? fw * 0.46 : fw - 96, h = wide ? fh * 0.46 : 640, x = (fw - w) / 2, top = B.pos === "top", y = top ? (wide ? 50 : 120) : fh - h - (wide ? 50 : 140);
  const into = t - it.a, left = it.b - t, inK = back(into / 0.42), alpha = Math.min(clamp(into / 0.14), clamp(left / 0.22));
  const slide = (1 - inK) * (top ? -1 : 1) * 190 + (1 - ease(left / 0.26)) * (top ? -1 : 1) * 120;
  g.save();
  g.setTransform(k, 0, 0, k, 0, 0); g.filter = "none"; g.globalCompositeOperation = "source-over"; g.globalAlpha = alpha;
  g.translate(x + w / 2, y + h / 2 + slide); g.scale(0.9 + 0.1 * inK, 0.9 + 0.1 * inK); g.rotate((1 - ease(into / 0.5)) * (top ? -0.035 : 0.035));
  g.shadowColor = "rgba(0,0,0,.45)"; g.shadowBlur = 46; g.shadowOffsetY = 18;
  g.fillStyle = "#fbf7ef"; g.beginPath(); g.roundRect(-w / 2 - 12, -h / 2 - 12, w + 24, h + 24, 54); g.fill();
  g.shadowColor = "transparent"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 44); g.clip();
  const pic = PICS.get(desc(it.s));
  if (pic) {
    /* a slow move over the picture, the other way every other time */
    const q = clamp(into / Math.max(1, it.b - it.a)), dir = Math.round(it.s.start) % 2 ? 1 : -1;
    const z = Math.max(w / pic.width, h / pic.height) * (1.06 + 0.1 * q), pw = pic.width * z, ph = pic.height * z;
    g.drawImage(pic, -pw / 2 + dir * (q - 0.5) * (pw - w) * 0.7, -ph / 2, pw, ph);
  } else {
    const gr = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); gr.addColorStop(0, "#26324a"); gr.addColorStop(1, "#10151f");
    g.fillStyle = gr; g.fillRect(-w / 2, -h / 2, w, h);
    g.save(); g.rotate(t * 0.12); g.fillStyle = "rgba(255,255,255,.05)";
    for (let i = 0; i < 10; i++) { g.rotate(Math.PI / 5); g.beginPath(); g.moveTo(0, 0); g.lineTo(w, -70); g.lineTo(w, 70); g.fill(); }
    g.restore();
    if (window.SAEL?.ready()) {
      const ids = objectsFor(it.s), size = Math.min(h * 0.82, (w * 1.05) / ids.length);
      ids.forEach((id, i) => {
        const age = into - i * 0.16;
        if (age < 0) return;
        const s = size * back(age / 0.4), px = (i - (ids.length - 1) / 2) * (w / (ids.length + 0.15));
        g.drawImage(window.SAEL.render3d(id, age, i % 2 ? -0.3 : 0.2), px - s / 2, -s / 2 + Math.sin(age * 2.6 + i) * 12, s, s);
      });
    }
  }
  g.restore();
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
async function picture(what) {
  if (parent === window) throw new Error(L("افتح الصفحة من داخل الاستوديو", "open this page from inside the studio"));
  const text = `A realistic cinematic B-roll photograph that illustrates this: "${what}". One clear subject, natural light, shallow depth of field, landscape framing. No text, letters, captions, logos or watermarks anywhere in the image.`;
  let why = "";
  for (const m of good ? [good, ...BR_MODELS.filter((x) => x !== good)] : BR_MODELS) {
    for (const shaped of [true, false]) {
      const cfg = { responseModalities: ["TEXT", "IMAGE"], ...(shaped ? { imageConfig: { aspectRatio: "4:3" } } : {}) };
      B.calls++;
      const r = await post(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=`, { contents: [{ role: "user", parts: [{ text }] }], generationConfig: cfg });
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
async function make() {
  if (B.busy) return;
  const items = plan(segsNow());
  if (!items.length) { B.note = L("ارفع مقطعاً ودع الذكاء يكتب الكلام أولاً", "Upload a clip and let the AI write the words first"); return ui(); }
  B.on = true; B.busy = true; B.note = "";
  try {
    window.THREE ||= await import("three").catch(() => null);
    if (B.src === "ai") {
      const need = [...new Set(items.map((p) => desc(p.s)))].filter((d) => !PICS.has(d));
      for (let i = 0; i < need.length; i++) {
        B.note = L("يرسم الصورة", "Making picture") + ` ${i + 1}/${need.length}…`; ui();
        try { PICS.set(need[i], await picture(need[i])); show(); }
        catch (e) {
          /* if the very first one fails, the rest would too: stop paying for tries and use the 3D objects */
          B.note = L("تعذّرت صور Gemini، فاستُعملت مجسّمات الاستوديو", "Gemini pictures failed, using the studio's 3D objects") + " (" + (e?.message || e) + ")";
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
  box.innerHTML = `<b>🎬 ${L("لقطات B-roll تلقائية", "Automatic B-roll")}</b>
  <div class="r"><span>${L("المكان", "Place")}</span>${btn("pos", "top", L("فوق", "Top"))}${btn("pos", "bottom", L("تحت", "Bottom"))}</div>
  <div class="r"><span>${L("الصور", "Pictures")}</span>${btn("src", "ai", "Gemini")}${btn("src", "3d", L("مجسّمات الاستوديو (مجاناً)", "Studio 3D (free)"))}</div>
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
ui(); mount(); setTimeout(mount, 1500); setTimeout(mount, 6000);
window.SWBR = { draw, plan: () => plan(segsNow()), state: B, pictures: PICS, make, mount };
})();
