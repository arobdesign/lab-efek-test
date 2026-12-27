# Puts "Templates" in the studio menu as a feature of its own. Edits studio.html's own page (not the packed cartoon page);
# safe to run again: an edit that is already there is skipped.
import sys
p=sys.argv[1]; s=open(p,encoding='utf-8',newline='').read()
def edit(old,new,mark):
    global s
    if mark in s: return
    assert s.count(old)==1,(old,s.count(old)); s=s.replace(old,new)
edit('<button data-go="wd" data-i="navWd"></button></nav>','<button data-go="wd" data-i="navWd"></button><button data-go="tpl" data-i="navTpl"></button></nav>','data-go="tpl"')
edit('    wdLoad: [','    navTpl: ["\\u0627\\u0644\\u0642\\u0648\\u0627\\u0644\\u0628", "Templates"],\n    wdLoad: [','navTpl: [')
# same subscription as before: templates were part of "Talk to cartoon"
edit('var FEAT_OF = { studio: "toon", fx: "fx", wd: "talk" };','var FEAT_OF = { studio: "toon", fx: "fx", wd: "talk", tpl: "talk" };','tpl: "talk"')
edit('const n = nm[v] || [','const n = (v === "tpl" ? ["\\u0627\\u0644\\u0642\\u0648\\u0627\\u0644\\u0628", "Templates"] : nm[v]) || [','v === "tpl" ? ["')
edit('one = BUY_LINKS[v], all = BUY_LINKS.all;','one = BUY_LINKS[v === "tpl" ? "wd" : v], all = BUY_LINKS.all;','BUY_LINKS[v === "tpl"')
edit('b.dataset.buy === "all" ? all : one','b.dataset.buy === "all" ? all : one','b.dataset.buy === "all" ? all : one')
edit('$("#wdv").hidden = v !== "wd";\n    if (v === "wd") openWd();','$("#wdv").hidden = v !== "wd" && v !== "tpl";\n    if (v === "wd" || v === "tpl") {\n      openWd();\n      wdView();\n    }','wdView();\n    }')
edit('  var VIEW = "home";\n','  var VIEW = "home";\n  function wdView() {\n    if (wdOn) wdWin()?.postMessage({ type: "tpl-view", on: VIEW === "tpl" }, "*");\n  }\n','function wdView()')
edit('const reply = (m) => e.source.postMessage(m, "*");\n    if (d.type === "fx-mode")','const reply = (m) => e.source.postMessage(m, "*");\n    if (d.type === "tpl-ready") wdView();\n    else if (d.type === "fx-mode")','d.type === "tpl-ready"')
edit('], go: () => go("wd") },\n','], go: () => go("wd") },\n    { id: "tpl", ic: "\\u{1F5C2}\\uFE0F", ar: ["\\u0627\\u0644\\u0642\\u0648\\u0627\\u0644\\u0628", "\\u0627\\u062E\\u062A\\u0631 \\u0642\\u0627\\u0644\\u0628\\u0627\\u064B\\u060C \\u0627\\u0631\\u0641\\u0639 \\u0645\\u0642\\u0637\\u0639\\u0643\\u060C \\u0639\\u062F\\u0651\\u0644 \\u0648\\u0635\\u062F\\u0651\\u0631."], en: ["Templates", "Pick a template, upload your clip, adjust and export."], go: () => go("tpl") },\n','id: "tpl", ic:')
# four menu items don't fit one row on a phone
edit('.modesw button.on{background:var(--grad);color:#fff}','.modesw button.on{background:var(--grad);color:#fff}\n@media(max-width:600px){.modesw{display:grid;grid-template-columns:1fr 1fr;width:100%;box-sizing:border-box}.modesw button{justify-content:center}}','@media(max-width:600px){.modesw{display:grid')
edit('  function wdView() {\n','  var kmT = 0;\n  function openKamera(file) {\n    go("fx");\n    clearInterval(kmT);\n    if (VIEW !== "fx") return;\n    let n = 0;\n    kmT = setInterval(() => {\n      if (++n > 100) clearInterval(kmT);\n      else fxWin()?.postMessage({ type: "km-open", file }, "*");\n    }, 600);\n  }\n  function wdView() {\n','function openKamera(')
edit('    if (d.type === "tpl-ready") wdView();\n','    if (d.type === "tpl-ready") wdView();\n    else if (d.type === "tpl-kamera") openKamera(d.file);\n    else if (d.type === "km-ack") clearInterval(kmT);\n','d.type === "tpl-kamera"')
open(p,'w',encoding='utf-8',newline='').write(s)
print('shell ok')
