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
sub('  function stage(t2) {\n    if (!P.scenes.length) return;\n', '''  // frames the speaker together with the animals, head to hoof
  function animalShot(s, who, beasts) {
    const me = s.cast.find((c) => c.who === who), sp = me ? spotOf(s, me) : beasts[0];
    const lo = Math.min(sp.x - 0.5, ...beasts.map((a) => a.x - a.len / 2)), hi = Math.max(sp.x + 0.5, ...beasts.map((a) => a.x + a.len / 2));
    const cx = (lo + hi) / 2, z = Math.max(...beasts.map((a) => a.z)), tan = Math.tan(THREE4.MathUtils.degToRad(BASEFOV) / 2) * (RW / RH);
    const dist = Math.max(4.2, (hi - lo) / 2 / tan * 1.05);
    const sh = makeShotBase(V(cx + 0.3, 2.2, z + dist), V(cx, 0.95, z - 0.3), 0.35, 0, -0.05);
    sh.fov = [BASEFOV + 1, BASEFOV - 3];
    return sh;
  }
  function animalPlan(s) {
    const out = [], xs = s.cast.map((c) => spotOf(s, c).x), zs = s.cast.map((c) => spotOf(s, c).z);
    if (!window.SAEL?.animals || !showEls || !xs.length) return out;
    const minX = Math.min(...xs), maxX = Math.max(...xs), z = zs.reduce((a, b) => a + b, 0) / zs.length;
    let first = 0;
    for (const L2 of s.lines) for (const id of window.SAEL.animals(L2)) {
      if (out.length >= 4 || out.some((a) => a.id === id)) continue;
      const who = s.cast.find((c) => c.who === L2.who);
      const sp = who ? spotOf(s, who) : { x: 0, z }, small = id === "goat" || id === "sheep" || id === "rooster";
      // next to the speaker, toward the middle of the set, a step in front so nobody hides it
      if (!first) first = sp.x > 0 ? -1 : 1;
      const n = out.length, side = n % 2 ? -first : first, gap = (small ? 0.8 : 1.15) + (n > 1 ? 0.8 : 0);
      out.push({ id, at: L2.t0, side, x: Math.max(-2.7, Math.min(2.7, sp.x + side * gap)), z: sp.z + (small ? 0.8 : 0.5) + n * 0.1, len: small ? 1.1 : 2 });
    }
    return out;
  }
  function stage(t2) {
    if (!P.scenes.length) return;
''')
sub('    for (const k in BAV) BAV[k].root.visible = false;\n    const c = camAt(s, lt, si);\n',
    '    for (const k in BAV) BAV[k].root.visible = false;\n    window.SAEL?.stage?.(scene3, animalPlan(s).filter((a) => lt >= a.at).map((a) => ({ ...a, age: lt - a.at })));\n    const c = camAt(s, lt, si);\n')
# the camera goes wide, with room for the animal, on the line that mentions it
sub('const key = JSON.stringify([s.env, s.cast, s.lines.map((L2) => [L2.who, L2.t0, L2.dur]),',
    'const key = JSON.stringify([s.env, s.cast, showEls, s.lines.map((L2) => [L2.who, L2.t0, L2.dur, window.SAEL?.animals?.(L2)]),')
sub('      if (L2.who !== prev || kind !== "single" || L2.dur > 3.2) {\n        const sh = makeShot(kind, s, L2.who, other, k++);',
    '''      const beasts = animalPlan(s).filter((a) => window.SAEL.animals(L2).includes(a.id));
      if (beasts.length) {
        cues.push({ t: Math.max(0, L2.t0 - 0.12), shot: animalShot(s, L2.who, beasts), cut: true });
        prev = L2.who;
        return;
      }
      if (L2.who !== prev || kind !== "single" || L2.dur > 3.2) {
        const sh = makeShot(kind, s, L2.who, other, k++);''')

open(p, 'w', encoding='utf-8', newline='').write(s)
print('elements ok')
