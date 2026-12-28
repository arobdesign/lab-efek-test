  // ---- "Create your character" window. Source: template/mychar_ui.js ----
  var mcDraft = null, mcTab = "me", mcView = "toon";
  function mcForget(id) {
    delete avatars[id];
    delete avatars["toon" + id];
    delete avatars["block" + id];
    thumbs = {};
    if (BAV[id]) {
      scene3.remove(BAV[id].root);
      delete BAV[id];
    }
    for (const c of cards) c.last = "";
  }
  function mcPersist() {
    try {
      localStorage.setItem(MC_KEY, JSON.stringify(mcStored));
      return true;
    } catch {
      return false;
    }
  }
  function mcRefresh(id) {
    mcRegister();
    mcForget(id);
    if (VIEW === "home") renderHome();
    else if (P.scenes.length) changed();
  }
  function mcNew(preset) {
    const p = MC_PRESETS.find((x) => x[0] === preset) || MC_PRESETS[0];
    return { id: "", preset: p[0], name: "", cfg: mcConfig(p[0]) };
  }
  function mcSave() {
    const d = mcDraft, p = MC_PRESETS.find((x) => x[0] === d.preset) || MC_PRESETS[0];
    if (!d.id && mcStored.length >= MC_MAX) return mcNote(t("عندك ٣ شخصيات. احذف واحدة أولاً.", "You already have 3 characters. Delete one first."));
    const isNew = !d.id;
    const rec = { id: d.id || "my" + Date.now().toString(36), preset: d.preset, name: d.name.trim().slice(0, 24) || t(p[2], p[3]), cfg: { ...d.cfg } };
    const at = mcStored.findIndex((x) => x.id === rec.id);
    if (at < 0) mcStored.push(rec);
    else mcStored[at] = rec;
    d.id = rec.id;
    d.name = rec.name;
    const ok = mcPersist();
    mcRefresh(rec.id);
    mcPaint();
    if (isNew && ok) return mcDone(rec);
    mcNote(ok ? t("تم الحفظ ✓ تلقاها في «أضف شخصية» والذكاء الاصطناعي يستخدمها في القصص.", "Saved ✓ It is now under “Add a character”, and the AI script writer uses it.") : t("المتصفح ما يسمح بالحفظ، تبقى الشخصية لين تسكر الصفحة.", "This browser blocks saving, so the character lasts until you close the page."));
  }
  function mcDelete() {
    const id = mcDraft.id;
    if (!id) return;
    mcStored = mcStored.filter((x) => x.id !== id);
    mcPersist();
    // scenes that used it fall back to the host
    for (const s of P.scenes) {
      const gone = s.cast.some((k) => k.who === id);
      if (!gone) continue;
      const to = s.cast.some((k) => k.who === "host") ? "" : "host";
      for (const l of s.lines) if (l.who === id) {
        l.who = to || "host";
        l.voice = null;
      }
      s.cast = to ? s.cast.map((k) => k.who === id ? { ...k, who: to } : k) : s.cast.filter((k) => k.who !== id);
    }
    mcDraft = mcNew("sa_man");
    mcRefresh(id);
    mcPaint();
  }
  function mcNote(msg) {
    const n = document.getElementById("mcNote");
    if (n) n.textContent = msg;
  }
  function mcDrawToon(canvas, cfg, crop) {
    const c = document.createElement("canvas");
    c.width = 600;
    c.height = 1120;
    bodyFront(new Pen(c.getContext("2d")), mcOutfit(cfg), { soleY: 1080, mode: "stand", expr: "smile", seed: 3 });
    const g = canvas.getContext("2d"), kid = cfg.age === "kid";
    g.clearRect(0, 0, canvas.width, canvas.height);
    if (crop) {
      const sz = kid ? 310 : 350, cy = kid ? 530 : 360;
      g.drawImage(c, 300 - sz / 2, cy - sz / 2, sz, sz, 0, 0, canvas.width, canvas.height);
    } else g.drawImage(c, 50, 100, 500, 1020, 0, 0, canvas.width, canvas.height);
  }
  // one character in a given look, drawn with the Roblox-style 3D model
  function mcBlockShot(cfg, size, dist) {
    BLOCK.__preview = mcBlock(cfg);
    const url = blockPortrait("__preview", "", size, dist);
    delete BLOCK.__preview;
    return url;
  }
  var mcThumbs = {};
  // head-and-shoulders picture in the chosen style
  function mcFace(cfg) {
    if (mcView === "block") return mcBlockShot(cfg, 160, 2.1);
    const cv = document.createElement("canvas");
    cv.width = cv.height = 160;
    mcDrawToon(cv, cfg, true);
    return cv.toDataURL();
  }
  function mcThumb(preset) {
    return mcThumbs[mcView + preset] || (mcThumbs[mcView + preset] = mcFace(mcConfig(preset)));
  }
  // "your character is ready" pop-up; with all slots used it shows the whole set
  function mcDone(rec) {
    const box = document.querySelector("#mcwin .mcbox");
    if (!box) return;
    const left = MC_MAX - mcStored.length, list = left ? [rec] : mcStored;
    const el = document.createElement("div");
    el.className = "mcpop";
    el.innerHTML = `<div class="mccard" role="dialog" aria-modal="true"><h3>🎉 ${left ? t("مبروك! شخصيتك جاهزة", "Congratulations! Your character is ready") : t("مبروك! اكتملت شخصياتك", "Congratulations! All your characters are ready")}</h3>
<div class="mcfaces">${list.map((x) => `<figure><img alt="" src="${mcFace({ ...MC_BASE, ...x.cfg })}"><figcaption>${esc(x.name)}</figcaption></figure>`).join("")}</div>
<p>${left === 2 ? t("باقي لك شخصيتين.", "You have 2 characters left.") : left === 1 ? t("باقي لك شخصية واحدة.", "You have 1 character left.") : t("استخدمت ٣ من ٣. تقدر تعدّل أو تحذف أي وحدة.", "You have used 3 of 3. You can edit or delete any of them.")}</p>
<div class="mcacts">${left ? `<button class="mcbtn ghost2" data-another>${t("أنشئ شخصية ثانية", "Create another")}</button>` : `<button class="mcbtn ghost2" data-done>${t("تمام", "Done")}</button>`}<button class="mcbtn" data-video>${t("ابدأ فيديو", "Make a video")}</button></div></div>`;
    box.appendChild(el);
    el.querySelector("[data-video]").focus();
  }
  // "My characters" on the Home screen
  function mcHome() {
    const hero = document.querySelector("#home main > section");
    if (!hero || !mcStored.length) return;
    const el = document.createElement("section");
    el.className = "bg-surface-container-low border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md";
    const card = "bg-surface-container border border-outline-variant rounded-xl p-gutter-sm hover:border-primary-container";
    const style = "width:128px;display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer";
    el.innerHTML = `<div class="flex items-center gap-gutter-sm"><h2 class="font-headline text-title-lg text-on-surface">${t("شخصياتي", "My characters")}</h2><span class="px-gutter-sm py-gutter-xs rounded-full bg-surface-container-high border border-outline-variant font-mono text-mono-sm text-secondary">${mcStored.length}/${MC_MAX}</span></div>
<div style="display:flex;flex-wrap:wrap;gap:12px">${mcStored.map((x) => `<button class="${card}" style="${style}" data-myslot="${x.id}"><img alt="" style="width:104px;height:104px;border-radius:12px;background:${mcView === "block" ? "#e9eef5" : "#f3d58a"}" src="${mcFace({ ...MC_BASE, ...x.cfg })}"><span class="font-label text-label-lg text-on-surface">${esc(x.name)}</span></button>`).join("")}${mcStored.length < MC_MAX ? `<button class="${card} text-on-surface" style="${style};justify-content:center;min-height:146px" data-myslot=""><span style="font-size:32px">＋</span><span class="font-label text-label-lg">${t("شخصية جديدة", "New character")}</span></button>` : ""}</div>`;
    hero.after(el);
    for (const b of el.querySelectorAll("[data-myslot]")) b.onclick = () => mcOpen(b.dataset.myslot);
  }
  function mcPreview() {
    const box = document.getElementById("mcStage");
    if (!box) return;
    box.style.background = mcView === "block" ? "#e9eef5" : "";
    if (mcView === "block") {
      box.innerHTML = `<img alt="" src="${mcBlockShot(mcDraft.cfg, 520, 5.4)}">`;
    } else {
      box.innerHTML = `<canvas width="500" height="1020"></canvas>`;
      mcDrawToon(box.firstChild, mcDraft.cfg, false);
    }
  }
  function mcPaint() {
    const root = document.getElementById("mcwin");
    if (!root) return;
    const d = mcDraft, c = d.cfg;
    const chips = (key, list, val) => list.map(([v, ar, en]) => `<button class="mcchip${val === v ? " on" : ""}" data-set="${key}" data-val="${v}">${t(ar, en)}</button>`).join("");
    const dots = (key, list, val, none) => (none ? `<button class="mcchip${!val ? " on" : ""}" data-set="${key}" data-val="">${t("بدون", "None")}</button>` : "") + list.map((v) => `<button class="mcdot${val === v ? " on" : ""}" style="background:${v}" data-set="${key}" data-val="${v}" aria-label="${v}"></button>`).join("");
    const row = (label, html) => `<div class="mcrow"><div class="mclbl">${label}</div><div class="mcopts">${html}</div></div>`;
    const cloth = c.head === "ghutra" || c.head === "shemagh";
    const scroll = root.querySelector(".mcside")?.scrollTop || 0;
    root.innerHTML = `<div class="mcbox" dir="${UI === "ar" ? "rtl" : "ltr"}">
<div class="mchead"><b>✨ ${t("أنشئ شخصيتك", "Create your character")}</b>
<div class="mcslots">${mcStored.map((s) => `<button class="mcslot${d.id === s.id ? " on" : ""}" data-slot="${s.id}"><canvas width="96" height="96" data-face="${s.id}"></canvas><span>${esc(s.name)}</span></button>`).join("")}${mcStored.length < MC_MAX ? `<button class="mcslot${!d.id ? " on" : ""}" data-new><i>＋</i><span>${t("جديدة", "New")}</span></button>` : ""}<em>${mcStored.length}/${MC_MAX}</em></div>
<button class="mcx" data-close aria-label="close">✕</button></div>
<div class="mcbody">
<div class="mcleft">${PLAN_BASIC ? "" : `<div class="mcopts mcviews">${chips("__view", [["toon", "🎨 كرتون", "🎨 Cartoon"], ["block", "🧱 روبلوكس", "🧱 Roblox"]], mcView)}</div>`}<div class="mcstage" id="mcStage"></div></div>
<div class="mcside">
<div class="mcopts mctabs">${chips("__tab", [["me", "الشرق الأوسط", "Middle East"], ["kid", "أطفال", "Kids"], ["elder", "كبار السن", "Elders"], ["job", "المهن", "Jobs"]], mcTab)}</div>
<div class="mcgrid">${MC_PRESETS.filter((p) => p[1] === mcTab).map((p) => `<button class="mcpre${d.preset === p[0] ? " on" : ""}" data-preset="${p[0]}"><img alt="" src="${mcThumb(p[0])}"><span>${t(p[2], p[3])}</span></button>`).join("")}</div>
${row(t("الاسم", "Name"), `<input id="mcName" maxlength="24" value="${esc(d.name)}" placeholder="${t("مثلاً: أبو فهد", "e.g. Abu Fahad")}">`)}
${row(t("العمر", "Age"), chips("age", MC_AGES, c.age))}
${row(t("اللبس", "Outfit"), chips("clothes", [["thobe", "ثوب / عباءة", "Thobe / abaya"], ["uniform", "زي عمل", "Work uniform"]], c.clothes))}
${row(t("لون اللبس", "Clothes colour"), dots("robe", MC_CLOTH, c.robe))}
${row(t("غطاء الرأس", "Headwear"), chips("head", MC_HEADS, c.head))}
${c.head === "shemagh" ? row(t("لون الشماغ", "Shemagh pattern"), chips("check", MC_CHECKS, c.check)) : c.head === "hair" ? "" : row(t("لون الغطاء", "Headwear colour"), dots("headColor", MC_HEADC, c.headColor))}
${cloth ? row(t("العقال", "Agal"), chips("agal", MC_AGALS, c.agal)) : ""}
${c.clothes === "thobe" ? row(t("البشت", "Bisht"), dots("bisht", ["#22202a", "#3b2a20", "#6b4a35", "#c8a36a", "#2b3a55"], c.bisht, true)) : ""}
${row(t("صديري / سترة", "Vest"), dots("vest", ["#7a2e3a", "#6b4a35", "#f08a24", "#c6e23a", "#2b3a55"], c.vest, true))}
${c.female ? "" : row(t("اللحية", "Beard"), chips("beard", MC_BEARDS, c.beard))}
${row(t("لون الشعر", "Hair colour"), dots("hairColor", MC_HAIRC, c.hairColor))}
${row(t("البشرة", "Skin"), dots("skin", MC_SKINS, c.skin))}
${row(t("نظارة", "Glasses"), chips("glasses", [["", "بدون", "No"], ["1", "نظارة", "Yes"]], c.glasses ? "1" : ""))}
</div></div>
<div class="mcfoot"><span id="mcNote"></span>${d.id ? `<button class="mcbtn ghost" data-del>${t("حذف", "Delete")}</button>` : ""}<button class="mcbtn" data-save>${d.id ? t("حفظ التعديل", "Save changes") : t("احفظ الشخصية", "Save character")}</button></div></div>`;
    root.querySelector(".mcside").scrollTop = scroll;
    for (const cv of root.querySelectorAll("[data-face]")) {
      const s = mcStored.find((x) => x.id === cv.dataset.face), cfg = { ...MC_BASE, ...s.cfg };
      if (mcView === "block") {
        const im = new Image();
        im.onload = () => cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
        im.src = mcBlockShot(cfg, 96, 2.1);
      } else mcDrawToon(cv, cfg, true);
    }
    root.querySelector("#mcName").oninput = (e) => d.name = e.target.value;
    mcPreview();
  }
  function mcClick(e) {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if ("close" in d) return mcClose();
    if ("save" in d) return mcSave();
    if ("done" in d) return b.closest(".mcpop").remove();
    if ("video" in d) {
      mcClose();
      return go("studio", "tpl");
    }
    if ("del" in d) {
      if (b.dataset.sure) return mcDelete();
      b.dataset.sure = "1";
      b.textContent = t("اضغط مرة ثانية للحذف", "Tap again to delete");
      return;
    }
    if ("another" in d) {
      mcDraft = mcNew(mcDraft.preset);
    } else if ("new" in d) mcDraft = mcNew(mcDraft.preset);
    else if (d.slot) {
      const s = mcStored.find((x) => x.id === d.slot);
      mcDraft = { id: s.id, preset: s.preset, name: s.name, cfg: { ...MC_BASE, ...s.cfg } };
      mcTab = (MC_PRESETS.find((x) => x[0] === s.preset) || MC_PRESETS[0])[1];
    } else if (d.preset) {
      mcDraft.preset = d.preset;
      mcDraft.cfg = mcConfig(d.preset);
    } else if (d.set === "__view") mcView = d.val;
    else if (d.set === "__tab") mcTab = d.val;
    else if (d.set === "glasses") mcDraft.cfg.glasses = !!d.val;
    else if (d.set) mcDraft.cfg[d.set] = d.val;
    else return;
    mcPaint();
  }
  function mcClose() {
    document.getElementById("mcwin")?.remove();
  }
  function mcOpen(slot) {
    mcClose();
    if (!PLAN_BASIC && P.style === "block") mcView = "block";
    if (!document.getElementById("mccss")) {
      const st = document.createElement("style");
      st.id = "mccss";
      st.textContent = `#mcwin{position:fixed;inset:0;z-index:2000;background:rgba(5,10,20,.72);display:flex;align-items:center;justify-content:center;padding:12px;color:#eef2f8;font-size:14px}
#mcwin button{cursor:pointer;font:inherit;color:inherit;border:1px solid #33415c;background:#1b2437;border-radius:10px}
#mcwin .mcbox{position:relative;width:min(980px,100%);height:min(720px,100%);background:#111827;border:1px solid #2b3750;border-radius:16px;display:flex;flex-direction:column;overflow:hidden}
#mcwin .mchead,#mcwin .mcfoot{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid #2b3750;flex-wrap:wrap}
#mcwin .mcfoot{border:0;border-top:1px solid #2b3750}
#mcwin .mcslots{display:flex;gap:6px;align-items:center;flex:1;flex-wrap:wrap}
#mcwin .mcslot{display:flex;align-items:center;gap:6px;padding:3px 10px 3px 3px}
#mcwin .mcslot canvas,#mcwin .mcslot i{width:34px;height:34px;border-radius:8px;background:#f3d58a;color:#111827;display:flex;align-items:center;justify-content:center;font-style:normal}
#mcwin em{font-style:normal;opacity:.65}
#mcwin .mcx{width:34px;height:34px}
#mcwin .mcbody{flex:1;display:flex;min-height:0}
#mcwin .mcleft{width:40%;display:flex;flex-direction:column;gap:8px;padding:12px;min-height:0}
#mcwin .mcstage{flex:1;min-height:0;border-radius:14px;background:linear-gradient(#f3d58a,#f3d58a 80%,#d9a94f 80%);display:flex;align-items:center;justify-content:center;overflow:hidden}
#mcwin .mcstage canvas,#mcwin .mcstage img{max-width:100%;max-height:100%;object-fit:contain}
#mcwin .mcviews{justify-content:center;flex:none}
#mcwin .mcviews .mcchip{flex:1;padding:8px 10px;font-weight:700}
#mcwin .mcside{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:12px}
#mcwin .mcgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:6px;flex:none}
#mcwin .mcpre{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;font-size:12px}
#mcwin .mcpre img{width:72px;height:72px;border-radius:10px;background:#e9eef5}
#mcwin .mcrow{display:flex;gap:8px;align-items:flex-start}
#mcwin .mclbl{width:96px;flex:none;opacity:.7;padding-top:5px;font-size:12px}
#mcwin .mcopts{display:flex;flex-wrap:wrap;gap:6px}
#mcwin .mcchip{padding:4px 10px}
#mcwin .mcdot{width:28px;height:28px;border-radius:50%}
#mcwin .on{border-color:#38bdf8;box-shadow:0 0 0 2px #38bdf8}
#mcwin input{background:#1b2437;border:1px solid #33415c;border-radius:10px;padding:6px 10px;color:inherit;font:inherit;width:220px;max-width:100%}
#mcwin #mcNote{flex:1;font-size:12px;color:#86efac}
#mcwin .mcbtn{padding:8px 18px;background:#38bdf8;border-color:#38bdf8;color:#06202e;font-weight:700}
#mcwin .mcpop{position:absolute;inset:0;z-index:2;background:rgba(5,10,20,.8);display:flex;align-items:center;justify-content:center;padding:16px}
#mcwin .mccard{background:#182238;border:1px solid #38bdf8;border-radius:18px;padding:22px;text-align:center;max-width:460px;width:100%;max-height:100%;overflow:auto}
#mcwin .mccard h3{margin:0 0 14px;font-size:19px}
#mcwin .mccard p{margin:12px 0 16px;opacity:.85}
#mcwin .mcfaces{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
#mcwin .mcfaces figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:6px}
#mcwin .mcfaces img{width:112px;height:112px;border-radius:14px;background:#e9eef5}
#mcwin .mcacts{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
#mcwin .mcbtn.ghost2{background:transparent;color:#eef2f8;border-color:#33415c}
#mcwin .mcbtn.ghost{background:transparent;color:#fca5a5;border-color:#7f3b45}
@media (max-width:700px){#mcwin{padding:0}#mcwin .mcbox{height:100%;border-radius:0}#mcwin .mcbody{flex-direction:column}#mcwin .mcleft{width:auto;height:38%;flex:none}#mcwin .mclbl{width:70px}}`;
      document.head.appendChild(st);
    }
    const el = document.createElement("div");
    el.id = "mcwin";
    el.onclick = mcClick;
    document.body.appendChild(el);
    const own = mcStored.find((s) => s.id === slot);
    if (own) {
      mcDraft = { id: own.id, preset: own.preset, name: own.name, cfg: { ...MC_BASE, ...own.cfg } };
      mcTab = (MC_PRESETS.find((x) => x[0] === own.preset) || MC_PRESETS[0])[1];
    } else if (slot === "") mcDraft = mcNew("sa_man");
    if (!mcDraft || mcDraft.id && !mcStored.some((s) => s.id === mcDraft.id)) mcDraft = mcNew("sa_man");
    mcPaint();
  }
