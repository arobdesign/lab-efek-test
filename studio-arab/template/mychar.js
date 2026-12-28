  // ===== My own characters ("Create your character"), up to 3 per user. Source: template/mychar.js =====
  var MC_KEY = "sawalefMyChars", MC_MAX = 3;
  var MC_SKINS = ["#fbe3cd", "#f1c8a2", "#dba67c", "#b97f57", "#8a5a3b"];
  var MC_CLOTH = ["#f7f5ef", "#ece6d6", "#d9c7a3", "#9db4c8", "#8c8f96", "#6b4a35", "#2b3a55", "#2f6b52", "#7a2e3a", "#b5547a", "#6c4a8c", "#22202a"];
  var MC_HEADC = ["#ffffff", "#efe6d2", "#c8343a", "#22202a", "#2f6b52", "#2b4d8c", "#b5547a", "#6c4a8c", "#e8b23a"];
  var MC_HAIRC = ["#1e1410", "#3a2416", "#6b4226", "#8f8a86", "#eeece6"];
  var MC_HEADS = [
    ["ghutra", "غترة", "Ghutra"], ["shemagh", "شماغ", "Shemagh"], ["turban", "عمامة", "Turban"], ["kufi", "طاقية", "Kufi"],
    ["fez", "طربوش", "Fez"], ["hijab", "حجاب", "Hijab"], ["hair", "بدون غطاء", "Hair only"], ["cap", "كاب", "Cap"],
    ["police", "قبعة شرطة", "Police cap"], ["hardhat", "خوذة", "Hard hat"], ["chef", "قبعة طباخ", "Chef hat"]
  ];
  var MC_AGALS = [["classic", "أسود مزدوج", "Classic"], ["thin", "رفيع", "Thin"], ["thick", "عريض", "Thick"], ["gold", "ملكي ذهبي", "Royal gold"], ["cords", "بخيوط متدلية", "With cords"], ["none", "بدون", "None"]];
  var MC_CHECKS = [["#c8343a", "أحمر", "Red"], ["#2b2730", "أسود", "Black"], ["#2f6b52", "أخضر", "Green"], ["#2b4d8c", "أزرق", "Blue"]];
  var MC_BEARDS = [["none", "بدون", "None"], ["mustache", "شارب", "Moustache"], ["short", "لحية خفيفة", "Short beard"], ["full", "لحية كاملة", "Full beard"]];
  var MC_AGES = [["kid", "طفل", "Child"], ["adult", "بالغ", "Adult"], ["elder", "كبير السن", "Elder"]];
  var MC_BASE = { female: false, age: "adult", clothes: "thobe", robe: "#f7f5ef", head: "ghutra", headColor: "#ffffff", check: "#c8343a", agal: "classic", bisht: "", vest: "", coat: false, apron: "", tassel: false, steth: false, badge: false, beard: "mustache", glasses: false, skin: "#f1c8a2", hairColor: "#1e1410" };
  // [id, group, Arabic, English, emoji, settings]
  var MC_PRESETS = [
    ["sa_man", "me", "سعودي · غترة", "Saudi · ghutra", "🇸🇦", {}],
    ["sa_shemagh", "me", "سعودي · شماغ", "Saudi · shemagh", "🇸🇦", { head: "shemagh", beard: "short" }],
    ["sa_bisht", "me", "بشت ملكي", "Bisht (formal)", "👑", { bisht: "#3b2a20", agal: "gold", beard: "full" }],
    ["ae_man", "me", "إماراتي · كندورة", "Emirati · kandura", "🇦🇪", { tassel: true, agal: "cords", beard: "short" }],
    ["om_man", "me", "عُماني · مصر", "Omani · mussar", "🇴🇲", { head: "turban", headColor: "#7a2e3a", robe: "#ece6d6", tassel: true, beard: "full" }],
    ["jo_man", "me", "شامي · كوفية", "Levant · keffiyeh", "🇯🇴", { head: "shemagh", check: "#2b2730", agal: "thick", robe: "#6b4a35" }],
    ["eg_man", "me", "مصري · جلابية", "Egyptian · galabeya", "🇪🇬", { head: "turban", headColor: "#efe6d2", robe: "#2b3a55" }],
    ["ma_man", "me", "مغربي · جلابة", "Moroccan · djellaba", "🇲🇦", { head: "fez", headColor: "#c8343a", robe: "#d9c7a3" }],
    ["sa_woman", "me", "عباءة وحجاب", "Abaya & hijab", "🧕", { female: true, robe: "#22202a", head: "hijab", headColor: "#22202a", beard: "none" }],
    ["ae_woman", "me", "عباءة مطرزة", "Embroidered abaya", "🧕", { female: true, robe: "#2b3a55", head: "hijab", headColor: "#b5547a", beard: "none" }],
    ["ma_woman", "me", "قفطان مغربي", "Moroccan kaftan", "🇲🇦", { female: true, robe: "#2f6b52", head: "hijab", headColor: "#e8b23a", beard: "none" }],
    ["boy", "kid", "ولد · طاقية", "Boy · kufi", "👦", { age: "kid", head: "kufi", beard: "none" }],
    ["boy_shemagh", "kid", "ولد · شماغ", "Boy · shemagh", "👦", { age: "kid", head: "shemagh", beard: "none" }],
    ["girl", "kid", "بنت · فستان", "Girl · dress", "👧", { age: "kid", female: true, robe: "#b5547a", head: "hair", hairColor: "#3a2416", beard: "none" }],
    ["girl_hijab", "kid", "بنت · حجاب", "Girl · hijab", "👧", { age: "kid", female: true, robe: "#6c4a8c", head: "hijab", headColor: "#efe6d2", beard: "none" }],
    ["grandpa", "elder", "جدّ", "Grandfather", "👴", { age: "elder", head: "shemagh", beard: "full", hairColor: "#eeece6", glasses: true, bisht: "#6b4a35" }],
    ["grandma", "elder", "جدّة", "Grandmother", "👵", { age: "elder", female: true, robe: "#6b4a35", head: "hijab", headColor: "#efe6d2", glasses: true, beard: "none" }],
    ["police", "job", "شرطي", "Police officer", "👮", { clothes: "uniform", robe: "#6f7d52", head: "police", headColor: "#3d4a2c", badge: true }],
    ["doctor", "job", "طبيب", "Doctor", "🩺", { coat: true, steth: true, glasses: true, head: "shemagh", beard: "short" }],
    ["nurse", "job", "ممرضة", "Nurse", "💉", { female: true, clothes: "uniform", robe: "#9db4c8", head: "hijab", headColor: "#ffffff", steth: true, beard: "none" }],
    ["qahwaji", "job", "قهوجي", "Coffee server", "☕", { robe: "#f7f5ef", head: "kufi", headColor: "#ffffff", vest: "#7a2e3a" }],
    ["delivery", "job", "مندوب توصيل", "Delivery rider", "🛵", { clothes: "uniform", robe: "#2f6b52", head: "cap", headColor: "#e8b23a", vest: "#e8b23a" }],
    ["engineer", "job", "مهندس موقع", "Site engineer", "👷", { head: "hardhat", headColor: "#ffffff", vest: "#f08a24", beard: "short" }],
    ["worker", "job", "عامل بناء", "Construction worker", "🚧", { clothes: "uniform", robe: "#2b3a55", head: "hardhat", headColor: "#e8b23a", vest: "#c6e23a", skin: "#dba67c" }],
    ["chef", "job", "طباخ", "Chef", "👨‍🍳", { clothes: "uniform", robe: "#f7f5ef", head: "chef", headColor: "#ffffff", apron: "#7a2e3a" }],
    ["merchant", "job", "تاجر", "Merchant", "🛍️", { head: "shemagh", check: "#2b2730", vest: "#6b4a35", beard: "full" }],
    ["teacher", "job", "معلّمة", "Teacher", "📚", { female: true, robe: "#2f6b52", head: "hijab", headColor: "#efe6d2", glasses: true, beard: "none" }],
    ["pilot", "job", "طيّار", "Pilot", "✈️", { clothes: "uniform", robe: "#2b3a55", head: "police", headColor: "#1f2a44", badge: true }]
  ];
  var mcConfig = (preset) => ({ ...MC_BASE, ...(MC_PRESETS.find((x) => x[0] === preset) || MC_PRESETS[0])[5] });
  var mcStored = [];
  try {
    const v = JSON.parse(localStorage.getItem(MC_KEY) || "[]");
    if (Array.isArray(v)) mcStored = v.filter((c) => c && /^my[a-z0-9]+$/.test(c.id)).slice(0, MC_MAX);
  } catch {
  }
  function mcOutfit(c) {
    const uni = c.clothes === "uniform", robe = c.robe;
    const o = { jacket: robe, pants: uni ? mul(robe, [0.6, 0.6, 0.65]) : robe, boots: c.female ? "#2a1f28" : "#6b4a2e", skin: c.skin, mc: c, collar: !uni ? !c.female : true };
    if (!uni) o.torsoMode = "robe";
    else {
      if (c.vest) o.vest = c.vest;
      o.waistBelt = true;
    }
    if (c.age === "kid") {
      o.build = "kid";
      o.blush = true;
    }
    if (c.female) o.blush = true;
    if (c.head === "ghutra" || c.head === "shemagh") {
      o.hat = "ghutra";
      o.ghutra = c.head === "ghutra" ? c.headColor : "#ffffff";
      if (c.head === "shemagh") o.ghutraCheck = c.check;
      o.igal = c.agal === "none" ? null : c.agal === "gold" ? "#d9a62e" : "#1c1a20";
      o.agal = c.agal;
    } else if (c.head === "turban") {
      o.hat = "sorban";
      o.sorban = c.headColor;
      o.sorbanCap = "#ffffff";
      o.sorbanTail = true;
    } else if (c.head === "kufi") {
      o.hat = "kopiah";
      o.sorbanCap = c.headColor;
      o.cap = "#d9a441";
    } else if (c.head === "hijab") {
      o.hat = "hijab";
      o.ghutra = c.headColor;
    } else if (c.head === "cap") {
      o.hat = "cap";
      o.cap = c.headColor;
    } else if (c.head === "hair") {
      o.hat = "hair";
      o.hair = c.hairColor;
      o.longHair = c.female;
    } else o.hat = "mc_" + c.head;
    if (c.beard !== "none") o.moustache = c.hairColor;
    if (c.glasses) o.glasses = "round";
    return o;
  }
  function mcBlock(c) {
    const uni = c.clothes === "uniform";
    const d = { skin: c.skin, thobe: c.robe, shoes: "#3a2a24", scale: c.age === "kid" ? 0.74 : c.female ? 0.95 : 1.02, hair: c.hairColor, head: c.head === "police" ? "mc_police" : c.head === "hardhat" || c.head === "chef" || c.head === "fez" || c.head === "cap" || c.head === "hair" ? "mc_" + c.head : c.head, cloth: c.headColor, female: c.female, mc: c };
    if (c.female) d.trim = "#d9a43a";
    if (c.coat) d.coat = ["#ffffff", "#c9d2da"];
    else if (c.bisht) d.coat = [c.bisht, "#d9a43a"];
    if (c.vest) d.vest = c.vest;
    if (c.beard === "full") d.beard = c.hairColor;
    if (c.beard === "short") d.goatee = true;
    if (c.beard !== "none") d.mustache = c.age === "elder" ? "white" : c.beard === "full" ? "big" : "thin";
    if (c.age === "elder") d.brow = c.hairColor;
    if (uni) d.sleeve = c.robe;
    return d;
  }
  function mcVoice(c) {
    if (c.age === "kid") return c.female ? ["Leda", 1.55] : ["Leda", 1.42];
    if (c.female) return c.age === "elder" ? ["Aoede", 0.95] : ["Kore", 1.2];
    if (c.age === "elder") return ["Charon", 0.75];
    return c.beard === "full" ? ["Orus", 0.85] : ["Puck", 1];
  }
  function mcEntry(s) {
    const c = { ...MC_BASE, ...s.cfg }, p = MC_PRESETS.find((x) => x[0] === s.preset) || MC_PRESETS[0], v = mcVoice(c);
    return { id: s.id, name: s.name, role: "شخصيتي · " + p[2], en: [s.name, "My character · " + p[3]], outfit: mcOutfit(c), voice: v[0], pitch: v[1], mine: true };
  }
  function mcRegister() {
    for (let i = CAST.length - 1; i >= 0; i--) if (CAST[i].mine) {
      delete BLOCK[CAST[i].id];
      CAST.splice(i, 1);
    }
    for (const s of mcStored) {
      CAST.push(mcEntry(s));
      BLOCK[s.id] = mcBlock({ ...MC_BASE, ...s.cfg });
    }
  }
  mcRegister();

  // ---- extra cartoon drawing: agal styles, bisht / coat / vest on the thobe, new hats, beard ----
  function mcRobe(p, o, g) {
    const c = o.mc, { chin, HH, u, sole } = g;
    if (!c) return;
    const bot = sole, top = chin - 0.1 * HH;
    const panel = (s, inner, col) => p.poly([[300 + s * inner * u, top], [300 + s * 80 * u, top], [300 + s * 90 * u, bot], [300 + s * (inner + 7) * u, bot]], col, 0);
    if (c.vest) {
      for (const s of [-1, 1]) {
        p.poly([[300 + s * 10 * u, top], [300 + s * 60 * u, top], [300 + s * 66 * u, chin + 0.62 * HH], [300 + s * 10 * u, chin + 0.62 * HH]], c.vest, 1.6 * u);
      }
      if (c.head === "hardhat" || c.head === "cap") for (const ry of [0.34, 0.5]) p.band([[300 - 64 * u, chin + ry * HH], [300 + 64 * u, chin + ry * HH]], "#f5f4d6", 0.055 * HH, 1.2 * u);
    }
    const coat = c.coat ? "#ffffff" : c.bisht;
    if (coat) for (const s of [-1, 1]) {
      panel(s, 17, coat);
      p.stroke([[300 + s * 17 * u, top], [300 + s * 24 * u, bot]], c.coat ? 1.8 * u : 4.4 * u, c.coat ? INK : "#d9a43a");
    }
    if (c.apron) p.poly([[300 - 26 * u, chin + 0.3 * HH], [300 + 26 * u, chin + 0.3 * HH], [300 + 36 * u, bot - 0.25 * HH], [300 - 36 * u, bot - 0.25 * HH]], c.apron, 2 * u);
    if (c.tassel) {
      p.stroke([[300 + 3 * u, chin + 0.04 * HH], [300 + 8 * u, chin + 0.42 * HH]], 2.2 * u, "#b9b2a4");
      p.ell(300 + 8 * u, chin + 0.47 * HH, 4 * u, 8 * u, "#efe9dc", 1.6 * u);
    }
    if (c.female) p.band([[300, chin + 0.1 * HH], [300, bot]], "#d9a43a", 5 * u, 1.2 * u);
  }
  // the same coat or vest seen from the side (walking)
  function mcSide(p, o, x, y0, y1, u) {
    const c = o.mc;
    if (!c) return;
    const col = c.coat ? "#ffffff" : c.bisht || c.vest;
    if (!col) return;
    p.poly([[x - 200 * u, y0], [x + 6 * u, y0], [x + 14 * u, y1], [x - 200 * u, y1]], col, 0);
    p.stroke([[x + 6 * u, y0], [x + 14 * u, y1]], c.coat ? 1.8 * u : 4.4 * u, c.coat ? INK : "#d9a43a");
  }
  function mcChest(p, o, g) {
    const c = o.mc, { chin, HH, u } = g;
    if (!c) return;
    if (c.steth) {
      p.stroke([[300 - 14 * u, chin], [300 - 18 * u, chin + 0.24 * HH], [300, chin + 0.36 * HH], [300 + 18 * u, chin + 0.24 * HH], [300 + 14 * u, chin]], 3.2 * u, "#3a4152");
      p.ell(300, chin + 0.39 * HH, 5.5 * u, 5.5 * u, "#c9ccd2", 2 * u);
    }
    if (c.badge) {
      p.ell(300 + 22 * u, chin + 0.18 * HH, 6.5 * u, 7.5 * u, "#e8c45a", 2 * u);
      p.dot(300 + 22 * u, chin + 0.18 * HH, 2.2 * u, "#8a6a1e");
    }
  }
  function mcBeard(p, o, hx, hc, H, side) {
    const c = o.mc;
    if (!c || c.beard !== "full" && c.beard !== "short") return;
    const full = c.beard === "full", u = H.a / 50, col = c.hairColor, pts = [];
    const from = side ? 20 : 12, to = side ? 105 : 168;
    for (let i = 0; i <= 16; i++) {
      const a = (from + (to - from) * i / 16) * Math.PI / 180;
      pts.push([hx + Math.cos(a) * H.a * 0.99, hc + Math.sin(a) * H.b * (full ? 1.2 : 1.03)]);
    }
    if (side) pts.push([hx + 4 * u, hc + 20 * u], [hx + 28 * u, hc + 26 * u]);
    else pts.push([hx - 34 * u, hc + 16 * u], [hx - 17 * u, hc + 30 * u], [hx, hc + 33 * u], [hx + 17 * u, hc + 30 * u], [hx + 34 * u, hc + 16 * u]);
    p.poly(pts, col, 2.4 * u);
  }
  function mcHat(p, o, g) {
    const { cx, hc, u, HH, crown, ow, R, sag, light2, side } = g;
    const col = o.mc.headColor, dark = mul(col, [0.62, 0.62, 0.68]);
    const dome = (yb, w, h) => R([...sag(yb, w).reverse(), ...ellPts(cx, yb - 4 * u, w, h, 180, 360, 0, 24)]);
    if (o.hat === "mc_fez") {
      const yb = crown + 0.27 * HH, body = R([...sag(yb, 34 * u).reverse(), [cx - 26 * u, yb - 0.4 * HH], [cx + 26 * u, yb - 0.4 * HH]]);
      p.shadedFill(body, col, dark, light2, 34 * u, 0.35);
      p.poly(body, null, ow);
      p.stroke(R([[cx, yb - 0.4 * HH], [cx + 34 * u, yb - 0.3 * HH], [cx + 37 * u, yb - 0.08 * HH]]), 3 * u, "#1c1a20");
    } else if (o.hat === "mc_hardhat") {
      const yb = crown + 0.3 * HH, body = dome(yb, 52 * u, 0.4 * HH);
      p.shadedFill(body, col, dark, light2, 52 * u, 0.35);
      p.poly(body, null, ow);
      p.band(R([[cx - 62 * u + (side ? 8 * u : 0), yb], [cx + 62 * u + (side ? 8 * u : 0), yb]]), col, 8 * u, 2.4 * u, "round");
      p.stroke(R([[cx, yb - 0.4 * HH], [cx, yb - 6 * u]]), 5 * u, dark);
    } else if (o.hat === "mc_chef") {
      const yb = crown + 0.24 * HH;
      for (const [dx, dy, r] of [[-30, 0.42, 26], [30, 0.42, 26], [0, 0.54, 31]]) p.ell(cx + dx * u, yb - dy * HH, r * u, r * u, col, ow * 0.8);
      const band = R([[cx - 40 * u, yb], [cx + 40 * u, yb], [cx + 42 * u, yb - 0.36 * HH], [cx - 42 * u, yb - 0.36 * HH]]);
      p.shadedFill(band, col, mul(col, SH_CLOTH), light2, 42 * u, 0.25);
      p.poly(band, null, ow);
    } else if (o.hat === "mc_police") {
      const yb = crown + 0.28 * HH, top = R([...sag(yb, 46 * u).reverse(), [cx - 58 * u, yb - 0.34 * HH], [cx, yb - 0.42 * HH], [cx + 58 * u, yb - 0.34 * HH]]);
      p.shadedFill(top, col, dark, light2, 56 * u, 0.4);
      p.poly(top, null, ow);
      p.band(R([[cx - 46 * u, yb - 4 * u], [cx + 46 * u, yb - 4 * u]]), "#151920", 0.1 * HH, 1.2 * u);
      const [bx, by] = R([[cx, yb - 0.24 * HH]])[0];
      p.ell(bx, by, 7 * u, 8 * u, "#e8c45a", 2 * u);
      const [px, py] = R([[cx + (side ? 34 * u : 0), yb + 2 * u]])[0];
      p.ell(px, py, (side ? 24 : 34) * u, 0.05 * HH, "#14161c", 2.8 * u, 0, 180, 0);
    }
  }
