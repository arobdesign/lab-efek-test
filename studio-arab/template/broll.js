/* B-roll for every template and for Talk to cartoon: a cinematic cutaway (full screen, or the top or bottom half)
   of what is being said, at the moment it is said. Over real footage it is made from our own library of
   photographed-looking objects (studio-arab/broll-assets), lit and filmed here; in the cartoon it uses the studio's
   cartoon objects. Gemini only reads the words: one short text call to name the topic and pick the object. */
(() => {
if (window.SWBR) return;
const BR_MAX = 6, BR_TEXT = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite", "gemini-2.5-flash"];
const ASSETS = "https://cdn.jsdelivr.net/gh/arobdesign/lab-efek-test@main/studio-arab/broll-assets/";
/* the library: id -> [what it is (for Gemini), topics, words that call for it] */
const LIB = {
  antique_ceramic_vase_01: ["an ancient ceramic vase", "history", /تاريخ|قديم|حضار|أثر|history|ancient/i],
  treasure_chest: ["a treasure chest", "history finance", /كنز|ثروة|رزق|غني|treasure|wealth|rich/i],
  seadogs_compass: ["an old brass compass", "history self education", /طريق|اتجاه|هدف|وجهة|بوصلة|direction|goal|path|way/i],
  antique_estoc: ["an antique sword", "history", /سيف|فارس|شجاع|sword|courage/i],
  marble_bust_01: ["a marble bust of a thinker", "history politics education", /فلسف|مفكر|عقل|تفكير|think|mind|philosoph/i],
  pocket_watch: ["a pocket watch", "history self other", /وقت|زمن|ساعة|دقيقة|عمر|سنة|سنين|time|hour|year|age/i],
  chess_set: ["a chess board", "politics business", /خطة|استراتيجي|سياس|منافس|ذكاء|strategy|politic|plan|compet/i],
  Megaphone_01: ["a megaphone", "politics business", /إعلان|تسويق|صوت|رسالة|marketing|announce|speak/i],
  CashRegister_01: ["a vintage cash register", "business finance", /بيع|مبيعات|محل|زبون|عميل|متجر|sale|shop|customer|store/i],
  coins: ["stacks of gold coins", "finance business", /مال|فلوس|ريال|دولار|راتب|ربح|دين|استثمار|ادخار|money|coin|salary|profit|invest|saving/i],
  vintage_suitcase: ["a vintage suitcase", "business other history", /سفر|سافر|رحلة|طيارة|غربة|travel|trip|journey|move/i],
  brass_goblets: ["brass goblets", "history finance", /ضيافة|كرم|ملك|feast|king/i],
  classic_laptop: ["a laptop computer", "tech business", /حاسوب|لابتوب|كمبيوتر|برمج|موقع|إنترنت|شغل|computer|laptop|software|website|work/i],
  circuit_board: ["an electronic circuit board", "tech science", /تقني|ذكاء اصطناع|شريحة|إلكترون|tech|chip|ai\b|electronic/i],
  gaming_console: ["a video game console", "tech", /لعبة|ألعاب|game/i],
  Camera_01: ["a photo camera", "tech other", /صور|كاميرا|تصوير|فيديو|محتوى|camera|photo|video|content/i],
  vintage_radio_transceiver: ["an old radio transmitter", "tech history politics", /راديو|خبر|أخبار|إعلام|radio|news|media/i],
  industrial_microscope: ["a microscope", "science health", /علم|بحث|دراسة|تحليل|science|research|study|analy/i],
  chemistry_set: ["laboratory glassware", "science education", /تجربة|كيمياء|مختبر|experiment|chemi|lab/i],
  moon_rock_01: ["a rock from the moon", "science", /فضاء|قمر|كوكب|كون|space|moon|planet|universe/i],
  magnifying_glass_01: ["a magnifying glass", "science education other", /تفاصيل|ابحث|فتش|اكتشف|search|detail|discover/i],
  food_apple_01: ["a red apple", "health", /أكل|غذاء|صحة|رجيم|تفاح|food|eat|diet|health/i],
  food_pomegranate_01: ["a pomegranate", "health", /فاكهة|fruit|nature/i],
  medical_box: ["a first aid box", "health", /مرض|طبيب|دكتور|علاج|مستشفى|ألم|sick|doctor|hospital|pain|treat/i],
  book_encyclopedia_set_01: ["a set of old books", "education history faith", /كتاب|كتب|اقرأ|قراءة|علم|تعلم|book|read|learn|knowledge/i],
  standing_chalkboard_01: ["a standing chalkboard", "education", /مدرسة|درس|معلم|طالب|جامعة|school|lesson|teacher|student/i],
  lightbulb_01: ["a light bulb", "education self business science", /فكرة|أفكار|إبداع|idea|creativ|innovat/i],
  desk_lamp_arm_01: ["a desk lamp", "education self business", /سهر|ليل|اجتهد|نجتهد|ذاكر|night|hard work/i],
  alarm_clock_01: ["an alarm clock", "self health", /صباح|استيقظ|نوم|عادة|عادات|morning|wake|sleep|habit/i],
  binoculars: ["binoculars", "self other business", /مستقبل|رؤية|بعيد|شوف|future|vision|far/i],
  wooden_ladder: ["a wooden ladder", "self business", /نجاح|ارتق|تطور|خطوة|أصعد|success|grow|step|climb/i],
  Lantern_01: ["a lit lantern", "faith history self", /نور|ضوء|ظلام|أمل|light|dark|hope/i],
  wooden_lantern_01: ["a wooden lantern", "faith", /رمضان|ليلة|فجر|ramadan|dawn|eid/i],
  brass_diya_lantern: ["a brass oil lamp", "faith history", /دعاء|دعوت|قلت له|ربي|pray|dua/i],
  brass_candleholders: ["brass candle holders", "faith history", /شمع|خشوع|candle/i],
  brass_pot_01: ["a brass pot", "faith history other health", /بيت|أهل|أسرة|قهوة|شاي|مجلس|ضيف|home|family|coffee|tea|guest/i],
  vintage_oil_lamp: ["an old oil lamp", "faith history self", /سجد|صلاة|صليت|الله|ربنا|allah|god|prayer|mosque/i],
  ornate_mirror_01: ["an ornate mirror", "self other", /نفسك|نفسي|ذات|قلبك|ثقة|yourself|self|confidence/i],
  large_iron_gate: ["a tall iron gate", "faith self history", /باب|أبواب|مفتوح|فرصة|door|gate|open|chance/i],
  large_castle_door: ["an old castle door", "history self faith", /دخل|خروج|سر|enter|secret/i],
  wall_clock: ["a wall clock", "self business other", /تأخر|موعد|انتظر|صبر|late|wait|patien|deadline/i],
  vintage_grandfather_clock_01: ["a grandfather clock", "history", /جد|أجداد|جيل|زمان|generation|grandfather/i],
  dartboard: ["a dartboard target", "self business", /تحدي|إصابة|تركيز|target|focus|aim/i],
  horse_statue_01: ["a horse statue", "history self", /قوة|حصان|انطلق|strength|horse|power/i],
};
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
  if (heardTopic) return CATS.find((c) => c[0] === heardTopic) || CATS[CATS.length - 1];
  const all = " " + transcript() + " ";
  let best = CATS[CATS.length - 1], n = 0;
  for (const c of CATS) { const hits = (all.match(c[5]) || []).length; if (hits > n) { n = hits; best = c; } }
  return best;
}
const B = { on: false, cat: "auto", pos: "full", busy: false, note: "", calls: 0 };
const PICKS = new Map(); /* what is said -> the object chosen for it */
const MODELS = new Map(); /* object id -> its loaded model */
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
const pickKey = (s) => catNow()[0] + "|" + desc(s);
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
/* ---------- the library: loaded once, lit and filmed on its own canvas ---------- */
let R3 = null, r3P = null;
function r3() {
  return (r3P ||= (async () => {
    const THREE = await import("three");
    const [{ GLTFLoader }, { MeshoptDecoder }, { RoomEnvironment }] = await Promise.all([import("three/addons/loaders/GLTFLoader.js"), import("three/addons/libs/meshopt_decoder.module.js"), import("three/addons/environments/RoomEnvironment.js")]);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.05, 60);
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.45;
    const key = new THREE.SpotLight(0xffe2bd, 60, 0, 0.5, 0.7, 2); key.position.set(0.6, 4.2, 1.8); scene.add(key);
    const rim = new THREE.DirectionalLight(0xc41e30, 3.2); rim.position.set(-2.5, 1.2, -2.2); scene.add(rim);
    const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
    R3 = { THREE, renderer, scene, cam, rim, loader };
    return R3;
  })().catch((e) => { r3P = null; throw e; }));
}
function coinStacks(THREE) {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xd9a63a, metalness: 0.9, roughness: 0.3, emissive: 0x4a3208 }), coin = new THREE.CylinderGeometry(0.34, 0.34, 0.075, 56);
  [[0, 0, 13], [-0.72, 0.18, 8], [0.7, 0.26, 5], [0.34, 0.66, 2], [-0.36, 0.62, 3]].forEach(([x, z, n], j) => { for (let i = 0; i < n; i++) { const c = new THREE.Mesh(coin, m); c.position.set(x + Math.sin(i * 2.3 + j) * 0.025, i * 0.082, z + Math.cos(i * 1.7) * 0.025); c.rotation.y = i; g.add(c); } });
  return g;
}
const loading = new Map();
function model(id) {
  if (MODELS.has(id)) return Promise.resolve(MODELS.get(id));
  if (!loading.has(id)) loading.set(id, (async () => {
    const { THREE, loader } = await r3();
    let obj;
    if (id === "coins") obj = coinStacks(THREE);
    else {
      const at = (window.SWBR_ASSETS || ASSETS) + id + ".glb";
      obj = (await loader.loadAsync(at).catch(() => loader.loadAsync(at.replace("cdn.jsdelivr.net/gh/", "raw.githubusercontent.com/").replace("@main", "/main")))).scene;
    }
    /* glass comes out as a black lump here: let it be see-through, and let the bulb glow */
    obj.traverse((o) => {
      const mt = o.material;
      if (!o.isMesh || !(mt.transmission > 0 || /glass/i.test(mt.name + " " + o.name))) return;
      mt.transmission = 0; mt.transparent = true; mt.opacity = 0.16; mt.depthWrite = false; mt.roughness = 0.08;
      if (id === "lightbulb_01") { mt.emissive = new THREE.Color(0xffb347); mt.emissiveIntensity = 2.2; mt.emissiveMap = null; mt.opacity = 0.72; }
    });
    if (id === "gaming_console") obj.rotation.y = Math.PI;
    /* every object the same size, standing on the floor at the middle */
    const box = new THREE.Box3().setFromObject(obj), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    const k = 1 / Math.max(size.x * 0.95, size.y, size.z * 0.8);
    const root = new THREE.Group(); obj.position.set(-c.x, -c.y, -c.z); root.add(obj); root.scale.setScalar(k);
    const m = { root, tall: size.y * k };
    MODELS.set(id, m);
    return m;
  })().catch((e) => { loading.delete(id); throw e; }));
  return loading.get(id);
}
/* the object in front of a slowly moving camera */
function film(m, w, h, age, q, accent, turn) {
  const { renderer, scene, cam, rim } = R3;
  if (renderer.domElement.width !== w || renderer.domElement.height !== h) renderer.setSize(w, h, false);
  cam.aspect = w / h;
  const need = 0.78 / Math.tan((cam.fov * Math.PI) / 360) / Math.min(1, cam.aspect * 1.15);
  const dist = need * (1.3 - 0.3 * ease(age / 1.6)) * (1 - 0.1 * q), a = turn * (0.55 - 0.42 * q) - 0.1;
  cam.position.set(Math.sin(a) * dist, dist * (0.3 - 0.1 * q), Math.cos(a) * dist);
  cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
  rim.color.set(accent);
  scene.add(m.root); renderer.render(scene, cam); scene.remove(m.root);
  return renderer.domElement;
}
let layer = null, soft = null;
/* the scene itself, on its own canvas at the size of the area it fills */
function scene(it, t, w, h, k) {
  layer ||= document.createElement("canvas");
  const lw = Math.round(w * k), lh = Math.round(h * k);
  if (layer.width !== lw || layer.height !== lh) { layer.width = lw; layer.height = lh; }
  const g = layer.getContext("2d");
  g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.filter = "none";
  const into = t - it.a, q = clamp(into / Math.max(1, it.b - it.a)), accent = catNow()[3], n = Math.round(it.s.start);
  g.fillStyle = "#08070a"; g.fillRect(0, 0, w, h);
  const bg = g.createRadialGradient(w / 2, h * 0.48, 40, w / 2, h * 0.48, Math.max(w, h) * 0.7);
  bg.addColorStop(0, accent + "66"); bg.addColorStop(0.55, accent + "1c"); bg.addColorStop(1, "#08070a00");
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const id = PICKS.get(pickKey(it.s)), m = id && MODELS.get(id);
  if (!toonMode() && m) {
    /* a pool of light on the floor, then the object standing in it */
    const size = Math.min(w, h * 0.8), floor = h * 0.52 + size * 0.34 * Math.min(1, m.tall);
    const pool = g.createRadialGradient(w / 2, floor, 10, w / 2, floor, size * 0.6); pool.addColorStop(0, "rgba(255,226,189,.3)"); pool.addColorStop(1, "rgba(255,226,189,0)");
    g.save(); g.translate(w / 2, floor); g.scale(1, 0.24); g.translate(-w / 2, -floor); g.fillStyle = pool; g.beginPath(); g.arc(w / 2, floor, size * 0.6, 0, 7); g.fill(); g.restore();
    const rk = Math.min(1, 1.35 / Math.max(1, k * 1.35)), rw = Math.round(lw * rk), rh = Math.round(lh * rk);
    g.filter = "saturate(.82) contrast(1.08)";
    g.drawImage(film(m, rw, rh, into, q, accent, n % 2 ? 1 : -1), 0, 0, w, h);
    g.filter = "none";
  } else if (toonMode() && window.SAEL?.ready()) {
    /* the cartoon keeps to cartoon objects */
    const ids = objectsFor(it.s), size = Math.min(h * 0.5, (w * 0.95) / Math.max(1.4, ids.length)) * (1 + 0.1 * q);
    g.fillStyle = accent; g.beginPath(); g.arc(w / 2, h * 0.52, size * 0.62 * back(into / 0.5), 0, 7); g.fill();
    ids.forEach((oid, i) => {
      const age = into - i * 0.18;
      if (age < 0) return;
      const main = !i, s = size * back(age / 0.45) * (main ? 1.15 : 0.62);
      const px = w / 2 + (main ? 0 : (i === 1 ? -1 : 1) * size * 0.78), py = h * (main ? 0.52 : 0.66) + Math.sin(age * 2.4 + i * 2) * 14;
      g.drawImage(window.SAEL.render3d(oid, age, i % 2 ? -0.3 : 0.2), px - s / 2, py - s / 2, s, s);
    });
  }
  /* a beam of light from above, dust in it, and dark corners */
  g.globalCompositeOperation = "screen";
  const beam = g.createLinearGradient(0, 0, 0, h * 0.8); beam.addColorStop(0, "rgba(255,240,220,.2)"); beam.addColorStop(1, "rgba(255,240,220,0)");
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
  const bare = !toonMode() && !MODELS.has(PICKS.get(pickKey(s))), mid = B.pos === "full" ? 0.5 : B.pos === "top" ? 0.25 : 0.75;
  const cy = fh * (bare ? mid : B.pos === "full" ? 0.19 : B.pos === "top" ? 0.41 : 0.9);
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
  if (captions || !MODELS.has(PICKS.get(pickKey(it.s)))) words(g, t, it, captions);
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

/* ---------- Gemini reads the words (text only, one call): the topic, and which object stands for each sentence ---------- */
const waits = new Map();
let rid = 0;
addEventListener("message", (e) => { const d = e.data || {}; if (d.type === "gk-fetch-res" && waits.has(d.id)) { const ok = waits.get(d.id); waits.delete(d.id); ok(d); } });
const post = (url, body) => new Promise((ok, no) => {
  const id = "br" + ++rid, timer = setTimeout(() => { waits.delete(id); no(new Error("timeout")); }, 60000);
  waits.set(id, (d) => { clearTimeout(timer); d.error ? no(new Error(d.error)) : ok(d); });
  parent.postMessage({ type: "gk-fetch", id, url, opts: { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } }, "*");
});
let heardTopic = null; /* what Gemini made of the clip, for "let the AI listen" */
async function direct(items) {
  if (parent === window) throw new Error("no studio");
  const topics = CATS.map((c) => c[0]);
  const text = `You choose B-roll for a short video. The whole talk: "${transcript().slice(0, 1500)}".
Topics: ${topics.join(", ")}.
Objects in the library (id: what it is): ${Object.entries(LIB).map(([id, a]) => id + ": " + a[0]).join("; ")}.
${B.cat === "auto" ? "First name the topic of the whole talk." : "The topic is " + B.cat + "."} Then for each numbered sentence choose the one object that stands for its meaning (a metaphor is fine), suited to the topic, never the same object twice.
${items.map((p, i) => i + 1 + ". " + said(p.s)).join("\n")}`;
  const body = { contents: [{ role: "user", parts: [{ text }] }], generationConfig: { responseMimeType: "application/json", temperature: 0.2, responseSchema: { type: "OBJECT", properties: { topic: { type: "STRING", enum: topics }, shots: { type: "ARRAY", items: { type: "OBJECT", properties: { n: { type: "INTEGER" }, object: { type: "STRING", enum: Object.keys(LIB) } }, required: ["n", "object"] } } }, required: ["topic", "shots"] } } };
  let why = "Gemini";
  for (const model_ of BR_TEXT) {
    B.calls++;
    const r = await post(`https://generativelanguage.googleapis.com/v1beta/models/${model_}:generateContent?key=`, body);
    if (r.status < 200 || r.status >= 300) { why = model_ + ": " + r.status; continue; }
    return JSON.parse((JSON.parse(r.text).candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").replace(/```json|```/g, ""));
  }
  throw new Error(why);
}
/* without Gemini: the words decide, then the topic's own shelf, never the same object twice */
function byWords(s, used) {
  const text = said(s) + " " + desc(s), cat = catNow()[0], ids = Object.keys(LIB).filter((id) => !used.has(id));
  return ids.find((id) => LIB[id][2].test(text) && LIB[id][1].includes(cat)) || ids.find((id) => LIB[id][2].test(text)) || ids.find((id) => LIB[id][1].includes(cat)) || ids.find((id) => LIB[id][1].includes("other"));
}
function show() {
  const p = plan(segsNow())[0];
  if (!p) return;
  const t = p.a + 1;
  if (toonMode()) window.WADH?.seek(t); else window.SWTPL?.seek(t);
}
async function make() {
  if (B.busy) return;
  heardTopic = null;
  const items = plan(segsNow());
  if (!items.length) { B.note = L("ارفع مقطعاً ودع الذكاء يكتب الكلام أولاً", "Upload a clip and let the AI write the words first"); return ui(); }
  B.on = true; B.busy = true; B.note = L("يختار اللقطات…", "Choosing the shots…"); ui();
  try {
    if (toonMode()) { window.THREE ||= await import("three").catch(() => null); B.note = ""; }
    else {
      let chosen = null;
      try { chosen = await direct(items); if (B.cat === "auto") heardTopic = chosen.topic; } catch (e) { console.warn("b-roll director", e); }
      const used = new Set();
      items.forEach((p, i) => {
        let id = chosen?.shots?.find((x) => x.n === i + 1)?.object;
        if (!LIB[id] || used.has(id)) id = byWords(p.s, used);
        used.add(id); PICKS.set(pickKey(p.s), id);
      });
      let got = 0, fail = "";
      B.note = L("يحمّل الأصول…", "Loading the objects…"); ui();
      await Promise.all(items.map((p) => model(PICKS.get(pickKey(p.s))).then(() => { got++; }, (e) => { fail = e?.message || String(e); console.warn("b-roll object", e); })));
      B.note = got ? "" : L("تعذّر تحميل الأصول، فظهر الكلام فقط", "Couldn't load the objects, showing words only") + " (" + fail + ")";
    }
    B.note ||= `${items.length} ` + L("مقاطع B-roll جاهزة", "B-roll shots ready");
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
  <div class="r"><button type="button" class="on" data-go ${B.busy ? "disabled" : ""}>✨ ${L("ركّب B-roll", "Add B-roll")}</button>${B.on && !B.busy ? `<button type="button" data-off>${L("إزالة", "Remove")}</button>` : ""}</div>
  <small>${B.note || L(`لقطة لكل فكرة، ${BR_MAX} كحدّ أقصى للمقطع`, `One shot per idea, at most ${BR_MAX} a clip`)}</small>`;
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
window.SWBR = { draw, under, reframe, active, plan: () => plan(segsNow()), state: B, picks: PICKS, models: MODELS, lib: LIB, load: model, make, mount };
})();
