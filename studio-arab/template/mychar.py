# Puts "Create your character" (mychar.js + mychar_ui.js) into studio.html. Safe to run again.
#   python3 template/mychar.py studio.html
import sys, re, pathlib
p = sys.argv[1]
s = open(p, encoding='utf-8', newline='').read()
here = pathlib.Path(__file__).parent
js = (here / 'mychar.js').read_text(encoding='utf-8') + (here / 'mychar_ui.js').read_text(encoding='utf-8')
assert '</script' not in js
block = '  /*MYCHAR-START*/\n' + js + '  /*MYCHAR-END*/\n'

def sub(a, b):
    global s
    if b in s: return
    assert s.count(a) == 1, (a, s.count(a))
    s = s.replace(a, b)

if '/*MYCHAR-START*/' in s:
    s = re.sub(r'  /\*MYCHAR-START\*/\n.*?  /\*MYCHAR-END\*/\n', lambda _: block, s, count=1, flags=re.S)
else:
    at = '  var castOf = (id) => CAST.find((c) => c.id === id) || CAST[0];\n'
    assert s.count(at) == 1
    s = s.replace(at, at + block)

# cartoon style: agal styles
sub('        const ringW = 6.2 * u;\n        for (const [dy, k] of [[0.13, 1], [0.055, 0.985]]) {',
    '        const ringW = 6.2 * u * (o.agal === "thin" ? 0.6 : o.agal === "thick" ? 1.55 : 1);\n'
    '        if (o.agal === "cords") for (const s2 of [-1, 1]) p.stroke(R([[cx + s2 * 44 * u, crown + 0.13 * HH], [cx + s2 * 54 * u, hc + 0.55 * HH]]), 2.6 * u, ig);\n'
    '        for (const [dy, k] of [[0.13, 1], [0.055, 0.985]]) {')
# new hats
sub('    if (o.hat === "shako" || o.hat === "shako_tall") {\n      const tall',
    '    if (o.hat && o.hat.startsWith("mc_")) return mcHat(p, o, { cx, hc, u, HH, crown, ow, R, sag, light2, side });\n'
    '    if (o.hat === "shako" || o.hat === "shako_tall") {\n      const tall')
# long hair behind the head
sub('    if (o.hat === "sorban" && o.sorbanTail) {\n',
    '    if (o.longHair) for (const s2 of side ? [-1] : [-1, 1]) p.ell(cx + s2 * H.a * 0.86, hc + 0.28 * HH, 15 * u, 0.46 * HH, o.hair, ow * 0.85);\n'
    '    if (o.hat === "sorban" && o.sorbanTail) {\n')
# bisht, coat, vest on the thobe; stethoscope and badge
sub('          if (o.sash) p.band([[300 - 44 * u, hipY - 0.2 * HH], [300 + 44 * u, hipY - 0.2 * HH]], o.sash, 0.1 * HH, 1.4 * u);\n        });\n      }\n      p.inkRing(dp, ow, thick);\n',
    '          if (o.sash) p.band([[300 - 44 * u, hipY - 0.2 * HH], [300 + 44 * u, hipY - 0.2 * HH]], o.sash, 0.1 * HH, 1.4 * u);\n          mcRobe(p, o, { chin, HH, u, sole: sole - robeHem * HH });\n        });\n      }\n      p.inkRing(dp, ow, thick);\n      mcChest(p, o, { chin, HH, u });\n')
sub('      p.rimLight(tp, jacketCol, light2, 5 * u, 0.78, 0.18);\n      p.inkRing(tp, ow, thick, 0.34);\n    }\n',
    '      p.rimLight(tp, jacketCol, light2, 5 * u, 0.78, 0.18);\n      p.inkRing(tp, ow, thick, 0.34);\n      mcChest(p, o, { chin, HH, u });\n    }\n')
# sitting, and walking seen from the side: keep the coat / vest
sub('        if (o.pocketWatch) p.arc(tcx + 8 * u, chin + 48 * u', '        if (o.mc && o.torsoMode === "robe") mcRobe(p, o, { chin, HH, u, sole: torsoBot + 0.06 * HH });\n        if (o.pocketWatch) p.arc(tcx + 8 * u, chin + 48 * u')
sub('        p.stroke(curve([300 + 4 * u, hipY], [mid + 4 * u, (hipY + hemY) / 2], [mid, hemY]), 1.8 * u, "rgba(31,21,38,0.22)");\n',
    '        p.stroke(curve([300 + 4 * u, hipY], [mid + 4 * u, (hipY + hemY) / 2], [mid, hemY]), 1.8 * u, "rgba(31,21,38,0.22)");\n        if (!(o.mc && o.mc.vest && !o.mc.bisht && !o.mc.coat)) mcSide(p, o, 300, topY, hemY + 20 * u, u);\n')
sub('    p.clip(tp, () => {\n      if (o.belt) p.band([[tcx - 0.65 * T.a', '    p.clip(tp, () => {\n      if (o.torsoMode === "robe") mcSide(p, o, tcx, chin - 0.3 * HH, torsoBot + 0.2 * HH, u);\n      if (o.belt) p.band([[tcx - 0.65 * T.a')
# beard, front and side
sub('    faceFront(p, hxC, hcC, W, expr,', '    mcBeard(p, o, hxC, hcC, H2, false);\n    faceFront(p, hxC, hcC, W, expr,')
sub('    faceSide(p, hx, hc, W, expr,', '    mcBeard(p, o, hx, hc, H, true);\n    faceSide(p, hx, hc, W, expr,')
# kid-sized portrait and badge for any child, not only the built-in one
sub('const isKid = id === "anak";', 'const isKid = castOf(id).outfit.build === "kid";')
sub('const cy = isKid ? 640 : 520,', 'const cy = isKid ? castOf(id).mine ? 800 : 640 : 520,')
sub('const kid = id === "anak", x = kid', 'const kid = castOf(id).outfit.build === "kid", x = kid')

# block style: new headwear, coloured shemagh, agal styles, glasses
sub('    headwear(d) {\n      const H = this.head;\n      if (d.head === "ghutra" || d.head === "shemagh") {\n        const cm = d.head === "shemagh" ? mat("#ffffff", 0.7, { map: checkTex() })',
    '''    headwear(d) {
      const H = this.head, c = d.mc;
      if (c && c.glasses) {
        const gm = mat("#2a2a32", 0.4);
        for (const sx of [-1, 1]) mesh(new THREE2.TorusGeometry(0.062, 0.011, 8, 18), gm, H, sx * 0.095, 0.25, 0.232);
        mesh(new THREE2.BoxGeometry(0.07, 0.013, 0.01), gm, H, 0, 0.26, 0.232);
      }
      if (d.head && d.head.startsWith("mc_")) {
        const col = d.head === "mc_hair" ? d.hair : d.cloth, m = mat(col, 0.6);
        if (d.head === "mc_hair" || d.head === "mc_fez" || d.head === "mc_chef") {
          const hm = mat(d.hair, 0.8);
          mesh(RB(0.5, 0.14, 0.46, 0.06), hm, H, 0, 0.43, -0.02);
          mesh(RB(0.5, d.female ? 0.62 : 0.36, 0.08, 0.03), hm, H, 0, d.female ? 0.16 : 0.28, -0.22);
          for (const sx of [-1, 1]) mesh(RB(0.06, d.female ? 0.56 : 0.26, 0.4, 0.02), hm, H, sx * 0.245, d.female ? 0.19 : 0.33, -0.03);
        }
        if (d.head === "mc_fez") mesh(new THREE2.CylinderGeometry(0.17, 0.21, 0.24, 20), m, H, 0, 0.6, -0.02);
        if (d.head === "mc_chef") {
          mesh(new THREE2.CylinderGeometry(0.22, 0.22, 0.2, 20), m, H, 0, 0.56, -0.02);
          mesh(new THREE2.SphereGeometry(0.27, 16, 12), m, H, 0, 0.72, -0.02).scale.y = 0.6;
        }
        if (d.head === "mc_cap" || d.head === "mc_police") {
          mesh(RB(0.52, 0.17, 0.48, 0.07), m, H, 0, 0.48, -0.01);
          mesh(RB(0.34, 0.035, 0.2, 0.015), mat(d.head === "mc_police" ? "#14161c" : col, 0.5), H, 0, 0.43, 0.3);
          if (d.head === "mc_police") mesh(new THREE2.SphereGeometry(0.04, 10, 8), mat("#e8c45a", 0.3, { metalness: 0.7 }), H, 0, 0.5, 0.235);
        }
        if (d.head === "mc_hardhat") {
          mesh(new THREE2.SphereGeometry(0.31, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), m, H, 0, 0.42, -0.01);
          mesh(new THREE2.CylinderGeometry(0.36, 0.36, 0.035, 24), m, H, 0, 0.43, -0.01);
        }
      } else if (d.head === "ghutra" || d.head === "shemagh") {
        const cm = d.head === "shemagh" ? mat("#ffffff", 0.7, { map: c ? canvasTex(128, 128, (g) => {
          g.fillStyle = "#f6f4f2";
          g.fillRect(0, 0, 128, 128);
          g.strokeStyle = c.check;
          g.lineWidth = 3.4;
          g.beginPath();
          for (let k = -128; k <= 256; k += 16) {
            g.moveTo(k, 0);
            g.lineTo(k + 128, 128);
            g.moveTo(k, 128);
            g.lineTo(k + 128, 0);
          }
          g.stroke();
        }) : checkTex() })''')
sub('        const plain = mat(d.cloth || "#f4f2f6", 0.7), igal = mat("#1c1a1e", 0.45);\n',
    '        const plain = mat(d.cloth || "#f4f2f6", 0.7), igal = mat(c && c.agal === "gold" ? "#d9a62e" : "#1c1a1e", 0.45);\n'
    '        if (c && c.agal === "cords") for (const sx of [-1, 1]) mesh(RB(0.025, 0.5, 0.025, 0.01), igal, H, sx * 0.2, 0.3, -0.31);\n')
sub('        for (const y of [0.5, 0.575]) {\n          const r = mesh(new THREE2.TorusGeometry(0.37, 0.032, 8, 4)',
    '        for (const y of c && c.agal === "none" ? [] : [0.5, 0.575]) {\n          const r = mesh(new THREE2.TorusGeometry(0.37, c && c.agal === "thin" ? 0.02 : c && c.agal === "thick" ? 0.048 : 0.032, 8, 4)')

# AI script writer: the user's own characters lead the story
sub('const castList = CAST.map((c) => `${c.id} = ${c.name}, ${c.role}`).join("\\n");',
    'const castList = CAST.map((c) => `${c.id} = ${c.name}, ${c.role}`).join("\\n") + (CAST.some((c) => c.mine) ? "\\nThe characters whose id starts with \\"my\\" were created by the user: make them the main characters unless the idea names others." : "");')

# Home button and a shortcut under "Add a character"
m = re.search(r'\n( *)(<button[^\n]*data-action="new"[^\n]*>)\n', s)
if 'data-action="mychar"' not in s:
    assert m
    btn = ('<button class="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-md rounded-full bg-tertiary text-on-tertiary font-label text-label-lg hover:opacity-95" data-action="mychar">'
           '✨ ${t("أنشئ شخصيتك", "Create your character")}</button>')
    s = s[:m.start()] + '\n' + m.group(1) + btn + s[m.start():]
sub('        if (action === "history") return histOpen();\n', '        if (action === "history") return histOpen();\n        if (action === "mychar") return mcOpen();\n')
sub('<div class="addcast">${CAST.filter(', '<button class="btn sm" data-mychar style="margin-bottom:6px">✨ ${t("أنشئ شخصيتك", "Create your character")}</button><div class="addcast">${CAST.filter(')
sub('    $$("[data-add]").forEach((b) => b.onclick = () => {\n', '    $$("[data-mychar]").forEach((b) => b.onclick = () => mcOpen());\n    $$("[data-add]").forEach((b) => b.onclick = () => {\n')

# block style: a user character's beard stays under the mouth, so lip movement shows
sub('        mesh(RB(0.44, 0.22, 0.14, 0.05), bm2, H, 0, 0.06, 0.17);\n        const tip = mesh(new THREE2.ConeGeometry(0.17, 0.3, 4), bm2, H, 0, -0.17, 0.17);',
    '        mesh(RB(0.44, d.mc ? 0.11 : 0.22, 0.14, 0.04), bm2, H, 0, d.mc ? 0 : 0.06, 0.17);\n        const tip = mesh(new THREE2.ConeGeometry(0.17, d.mc ? 0.2 : 0.3, 4), bm2, H, 0, d.mc ? -0.13 : -0.17, 0.17);')
sub('        tip.scale.set(1.3, 1, 0.6);\n', '        tip.scale.set(1.3, 1, 0.6);\n        if (d.mc) tip.visible = false;\n')

# "My characters" on the Home screen
sub('    // Project storage initializes just after the first screen mounts.\n', '    mcHome();\n    // Project storage initializes just after the first screen mounts.\n')

open(p, 'w', encoding='utf-8', newline='').write(s)
print('mychar ok')
