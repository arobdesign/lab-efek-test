# Puts elements.js (the 3D conversation elements of Cartoon Studio) into studio.html. Safe to run again.
#   python3 template/elements.py studio.html
import sys, re, pathlib
p = sys.argv[1]
s = open(p, encoding='utf-8', newline='').read()
js = (pathlib.Path(__file__).parent / 'elements.js').read_text(encoding='utf-8')
assert '</script' not in js
block = '<script id="sa-elements">\n' + js + '</script>\n'
if '<script id="sa-elements">' in s:
    s = re.sub(r'<script id="sa-elements">\n.*?</script>\n', lambda _: block, s, count=1, flags=re.S)
else:
    at = s.index('<script>\nfunction __studioBoot(){')
    s = s[:at] + block + s[at:]

def sub(a, b):
    global s
    if b in s: return
    assert s.count(a) == 1, (a, s.count(a))
    s = s.replace(a, b)

# draw them over the frame, under the captions; not while a cutaway card covers the picture or on the end card
sub('    drawIns(t2);\n    if (t2 < endAt || !endPad()) caption(t2);',
    '    drawIns(t2);\n    if (t2 < endAt || !endPad()) drawElements(t2);\n    if (t2 < endAt || !endPad()) caption(t2);')
sub('  var ENDCARD = 1.6;\n', '''  var showEls = true;
  function drawElements(t2) {
    const si = sceneAt(t2), s = P.scenes[si];
    if (!showEls || !s || !window.SAEL || insAt(t2)) return;
    const lt = t2 - s.t0, li = s.lines.findIndex((x) => lt >= x.t0 && lt < x.t0 + x.dur), line = s.lines[li];
    if (!line) return;
    const W2 = out.width, H = out.height, heads = [];
    let speaker = null;
    cam.updateMatrixWorld();
    s.cast.slice(0, 4).forEach((c, ci) => {
      const sp = spotOf(s, c), at = (isBlock() ? bav(c.who).root : cards[ci].mesh).position;
      const a = V(at.x, headY(sp), at.z).project(cam), b = V(at.x, headY(sp) + 0.45, at.z).project(cam);
      if (a.z > 1) return;
      const h = { x: (a.x + 1) / 2 * W2, y: (1 - a.y) / 2 * H, r: Math.abs(b.y - a.y) / 2 * H * 1.15 };
      heads.push(h);
      if (c.who === line.who) speaker = h;
    });
    const words = line.text.trim().split(/\\s+/);
    window.SAEL.draw(octx, W2, H, { line, key: si + ":" + li, t: lt - line.t0, times: lineWordTimes(line, words), heads, speaker });
  }
  var ENDCARD = 1.6;
''')

# on/off switch next to the captions one
sub('<label class="tog"><input type="checkbox" id="caps" checked> <span data-i="caps"></span></label>',
    '<label class="tog"><input type="checkbox" id="caps" checked> <span data-i="caps"></span></label>\n<label class="tog"><input type="checkbox" id="els" checked> <span data-i="els"></span></label>')
sub('    caps: ["\\u062A\\u0631\\u062C\\u0645\\u0629 \\u0639\\u0644\\u0649 \\u0627\\u0644\\u0634\\u0627\\u0634\\u0629", "On-screen captions"],\n',
    '    caps: ["\\u062A\\u0631\\u062C\\u0645\\u0629 \\u0639\\u0644\\u0649 \\u0627\\u0644\\u0634\\u0627\\u0634\\u0629", "On-screen captions"],\n    els: ["عناصر ثلاثية الأبعاد حسب الكلام", "3D elements that follow the talk"],\n')
sub('  $("#caps").onchange = (e) => {', '  $("#els").onchange = (e) => {\n    showEls = e.target.checked;\n    drawFrame(TNOW);\n  };\n  $("#caps").onchange = (e) => {')

# the AI script names an element per line (used when no word in the line matches)
sub('mood: { type: "STRING", enum: MOODS } }, required: ["who", "text", "mood"]', 'mood: { type: "STRING", enum: MOODS }, el: { type: "STRING" } }, required: ["who", "text", "mood"]')
sub('Keep Islamic values and Gulf/Levant cultural warmth', 'For a line that talks about a concrete thing, set el to the one id from this list that shows it, otherwise leave el empty: ${(window.SAEL?.IDS || []).join(", ")}.\nKeep Islamic values and Gulf/Levant cultural warmth')
sub('lines: (a.dialog || []).map((l) => ({ who: l.who, text: l.text, mood: l.mood, shot: l.shot, dur: 0, t0: 0 }))', 'lines: (a.dialog || []).map((l) => ({ who: l.who, text: l.text, mood: l.mood, shot: l.shot, el: l.el, elFor: l.text, dur: 0, t0: 0 }))')

# saved projects keep it
sub('who: L2.who, text: L2.text, mood: L2.mood, shot: L2.shot, voice:', 'who: L2.who, text: L2.text, mood: L2.mood, shot: L2.shot, el: L2.el, elFor: L2.elFor, voice:')
sub('const L2 = { who: l.who, text: l.text, mood: l.mood, shot: l.shot, dur: 0, t0: 0 };', 'const L2 = { who: l.who, text: l.text, mood: l.mood, shot: l.shot, el: l.el, elFor: l.elFor, dur: 0, t0: 0 };')
# animals mentioned in a scene walk in and stay on the floor of the set until the scene ends
sub('  function stage(t2) {\n    if (!P.scenes.length) return;\n', '''  // what stands on a set's floor (tables, chairs, sofas, pots, posts), so nothing walks through it
  const solids = {};
  function solidsOf(id) {
    if (solids[id]) return solids[id];
    const g = envGroup(id), list = [];
    g.updateMatrixWorld(true);
    g.traverse((o) => {
      if (!o.isMesh) return;
      const b = new THREE4.Box3().setFromObject(o);
      if (b.max.y > 0.12 && b.min.y < 1.6 && b.max.x - b.min.x < 5 && b.max.z - b.min.z < 5) list.push(b);
    });
    return solids[id] = list;
  }
  const boxHit = (b, x0, x1, z0, z1) => b.max.x > x0 && b.min.x < x1 && b.max.z > z0 && b.min.z < z1;
  const roomCache = {};
  // how far a character can start from its spot and walk in without crossing furniture
  function walkRoom(id, sp, side) {
    const key = id + sp.x + "," + sp.z + side;
    if (key in roomCache) return roomCache[key];
    const list = solidsOf(id).filter((b) => !boxHit(b, sp.x - 0.24, sp.x + 0.24, sp.z - 0.2, sp.z + 0.2));
    let d = 0;
    while (d < 3.2) {
      const x = sp.x + side * (d + 0.1);
      if (list.some((b) => boxHit(b, x - 0.24, x + 0.24, sp.z - 0.2, sp.z + 0.2))) break;
      d += 0.1;
    }
    return roomCache[key] = Math.min(3.2, d);
  }
  // the nearest free patch of floor to where an animal would like to stand
  function freeSpot(id, x, z, side, len, taken) {
    const hx = len * 0.42 + 0.15, hz = len * 0.26 + 0.15, list = solidsOf(id);
    const free = (x2, z2) => !list.some((b) => boxHit(b, x2 - hx, x2 + hx, z2 - hz, z2 + hz)) && !taken.some((t) => Math.abs(t.x - x2) < hx + t.hx && Math.abs(t.z - z2) < hz + t.hz);
    let best = null, cost = Infinity;
    for (const sd of [side, -side]) for (let i = -12; i <= 9; i++) for (let j = -16; j <= 8; j++) {
      const x2 = sd * Math.abs(x) + sd * i * 0.15, z2 = z + j * 0.2;
      const k = Math.abs(i) * 0.15 + Math.abs(j) * (j < 0 ? 0.35 : 0.2) + (sd === side ? 0 : 1.2);
      if (k < cost && Math.abs(x2) <= 3.2 && z2 <= z + 1.3 && z2 >= z - 1.8 && free(x2, z2)) best = { x: x2, z: z2, side: sd }, cost = k;
    }
    // a crowded set: give up the space between animals before the space around furniture
    if (!best && taken.length) return freeSpot(id, x, z, side, len, []);
    const at = best || { x, z, side };
    // slide in only over floor that is clear too
    let slide = 0;
    while (slide < 0.9 && free(at.x + at.side * (slide + 0.1), at.z)) slide += 0.1;
    return { ...at, slide, hx, hz };
  }
  // the camera's own look at an animal: low, close, slowly moving in
  function animalCam(a) {
    const tan = Math.tan(THREE4.MathUtils.degToRad(BASEFOV) / 2) * (RW / RH), dist = Math.max(3.4, a.len / 2 / tan * 1.12);
    return V(a.x - a.side * 0.9, a.h * 0.7 + 0.45, a.z + dist);
  }
  function animalShot(a) {
    const sh = makeShotBase(animalCam(a), V(a.x, a.h * 0.42, a.z), 0.7, a.side * 0.2, -0.1);
    sh.fov = [BASEFOV, BASEFOV - 5];
    return sh;
  }
  // during that look, a lamp post, table or tree standing in front of the animal steps out too
  const hidden = [];
  function clearView(s, a) {
    for (const o of hidden.splice(0)) o.visible = true;
    if (!a) return;
    const from = animalCam(a), half = a.len / 2 + 0.4;
    envGroup(s.env).traverse((o) => {
      if (!o.isMesh || !o.visible) return;
      const b = new THREE4.Box3().setFromObject(o);
      if (b.max.y > 0.12 && b.min.y < a.h + 0.5 && b.max.x - b.min.x < 5 && b.max.z - b.min.z < 5 && boxHit(b, Math.min(a.x - half, from.x), Math.max(a.x + half, from.x), a.z + a.len * 0.26 + 0.2, from.z + 0.3)) {
        o.visible = false;
        hidden.push(o);
      }
    });
  }
  // where each animal stands and when it walks in: beside the cast, never in front of a speaker
  function animalPlan(s) {
    const out = [], spots = s.cast.map((c) => spotOf(s, c));
    if (!window.SAEL?.animals || !showEls || !spots.length) return out;
    const xs = spots.map((p) => p.x), zs = spots.map((p) => p.z);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minZ = Math.min(...zs), z = zs.reduce((a, b) => a + b, 0) / zs.length;
    let first = 0, last = -9;
    for (const L2 of s.lines) for (const it of window.SAEL.animals(L2)) {
      const id = it.id;
      if (out.length >= 4 || out.some((a) => a.id === id)) continue;
      const who = s.cast.find((c) => c.who === L2.who), small = id === "goat" || id === "sheep" || id === "rooster";
      const h = { camel: 2.15, horse: 1.75, donkey: 1.35, cow: 1.35, goat: 0.9, sheep: 0.85, rooster: 0.55 }[id];
      const len = id === "rooster" ? 0.9 : small ? 1.3 : id === "camel" ? 2 : 1.8;
      // the side away from the speaker first, then alternate
      if (!first) first = who && spotOf(s, who).x > 0 ? -1 : 1;
      let side = out.length % 2 ? -first : first;
      const room = (d) => 2.9 - (d > 0 ? maxX : -minX);
      if (room(side) < len / 2 + 0.4 && room(-side) > room(side)) side = -side;
      const beside = out.filter((a) => a.side === side).length;
      let x = (side > 0 ? maxX : minX) + side * (len / 2 + 0.45 + beside * 0.7), pz = z + (small ? 0.65 : 0.4) - beside * 0.6;
      // no room at the side: stand behind the cast instead
      if (Math.abs(x) > 2.9) {
        x = side * 2.9;
        if (Math.abs(x - (side > 0 ? maxX : minX)) < len / 2 + 0.3) pz = minZ - 0.9 - beside * 0.5;
      }
      // it walks in as its name is said
      const words = L2.text.trim().split(/\\s+/).length, said = L2.dur * it.word / words;
      const at = Math.max(L2.t0 + Math.max(0, Math.min(said - 0.35, L2.dur - 2)), last + 1.8);
      last = at;
      const people = spots.map((p) => ({ x: p.x, z: p.z, hx: 0.35, hz: 0.3 }));
      out.push({ id, at, h, len, ...freeSpot(s.env, x, pz, side, len, people.concat(out)) });
    }
    return out;
  }
  function stage(t2) {
    if (!P.scenes.length) return;
''')
sub('    for (const k in BAV) BAV[k].root.visible = false;\n    const c = camAt(s, lt, si);\n',
    '    for (const k in BAV) BAV[k].root.visible = false;\n    const plan = animalPlan(s), hero = plan.find((a) => lt >= a.at && lt < a.at + 2);\n    // while the camera is on one animal, the others step out so none stands in its way\n    window.SAEL?.stage?.(scene3, plan.filter((a) => lt >= a.at && (!hero || a === hero)).map((a) => ({ ...a, age: lt - a.at })));\n    clearView(s, hero);\n    const c = camAt(s, lt, si);\n')
sub('return lerp(sp.x + fromSide * 3.2, sp.x,', 'return lerp(sp.x + fromSide * walkRoom(s.env, sp, fromSide), sp.x,')
# the camera goes wide, with room for the animal, on the line that mentions it
sub('const key = JSON.stringify([s.env, s.cast, s.lines.map((L2) => [L2.who, L2.t0, L2.dur]),',
    'const key = JSON.stringify([s.env, s.cast, showEls, s.lines.map((L2) => [L2.who, L2.t0, L2.dur, window.SAEL?.animals?.(L2), L2.text]),')
sub('    cues.sort((a, b) => a.t - b.t);\n    cueCache.set(s, { key, cues });', '''    cues.sort((a, b) => a.t - b.t);
    // as an animal is named, cut to it for two seconds, then back to whatever was on
    for (const a of animalPlan(s)) {
      const from = a.at, to = Math.min(a.at + 2, s.dur), back = [...cues].reverse().find((c) => c.t <= to);
      for (let i = cues.length - 1; i >= 0; i--) if (cues[i].t > from && cues[i].t <= to) cues.splice(i, 1);
      cues.push({ t: from, shot: animalShot(a), cut: true });
      if (to < s.dur - 0.2 && back) cues.push({ t: to, shot: back.shot, cut: true });
      cues.sort((x, y) => x.t - y.t);
    }
    cueCache.set(s, { key, cues });''')

open(p, 'w', encoding='utf-8', newline='').write(s)
print('elements ok')
