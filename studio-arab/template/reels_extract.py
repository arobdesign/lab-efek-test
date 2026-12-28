"""Reads the "Influencer 02B - Concept 10" After Effects project (five business stories) into RE_DATA for tpl.js (template 29).
usage: reels_extract.py <the .aep> <tpl.js>
Needs py_aep. Layers, shapes, keyframes and text animators are the project's own numbers. The part of tpl.js between the
REELS-DATA markers is replaced; safe to run again."""
import sys, re, json, py_aep

p = py_aep.parse(sys.argv[1]).project
comps = {c.name: c for c in p.compositions}

def rnd(v):
    if isinstance(v, float): return round(v, 3)
    if isinstance(v, (list, tuple)): return [rnd(x) for x in v]
    return v

def keys(pr, dims):
    ks, out = pr.keyframes, []
    spatial = "Position" in pr.match_name
    for i, k in enumerate(ks):
        vec = isinstance(k.value, (list, tuple))
        e = [rnd(k.time), rnd(k.value[:dims] if vec else k.value)]
        if i + 1 < len(ks) and type(k.value).__name__ != "Shape":
            n = ks[i + 1]; dt = n.time - k.time; o, inn = k.out_temporal_ease, n.in_temporal_ease
            v0 = k.value if vec else [k.value]; v1 = n.value if vec else [n.value]
            ez = []
            for d in range(dims if vec else 1):
                if len(o) == 1 or spatial:
                    dist = sum((a - b) ** 2 for a, b in zip(v0, v1)) ** .5 if len(v0) > 1 else v1[0] - v0[0]; eo, ei = o[0], inn[0]
                else: dist = v1[d] - v0[d]; eo, ei = o[d], inn[d]
                x1, x2 = eo.influence / 100, 1 - ei.influence / 100
                if abs(dist) < 1e-6 or int(k.out_interpolation_type) == 6612 and int(n.in_interpolation_type) == 6612: ez.append([0, 0, 1, 1]); continue
                ez.append(rnd([x1, x1 * eo.speed * dt / dist, x2, 1 - (ei.influence / 100) * ei.speed * dt / dist]))
            e.append(ez)
        out.append(e)
    return out

def val(pr, dims=2):
    """a plain value, or {k: keyframes, w: [frequency, amount] of wiggle(), lp: loop}"""
    ex = pr.expression if pr.expression_enabled else ""
    v = pr.value
    if isinstance(v, (list, tuple)): v = v[:dims]
    r = {}
    if pr.keyframes: r["k"] = keys(pr, dims)
    m = re.search(r"wiggle\(\s*([\d.]+)\s*,\s*([\d.]+)\s*\)", ex)
    if m: r["w"] = [float(m.group(1)), float(m.group(2))]
    if "loopOut" in ex: r["lp"] = "p" if "pingpong" in ex else "c"
    if not r: return rnd(v)
    if "k" not in r: r["v"] = rnd(v)
    return r

def transform(g):
    get = lambda n: g.property(n)
    pre = "ADBE Vector " if g.match_name == "ADBE Vector Transform Group" else "ADBE "
    rot = "ADBE Vector Rotation" if pre != "ADBE " else "ADBE Rotate Z"
    opa = "ADBE Vector Group Opacity" if pre != "ADBE " else "ADBE Opacity"
    anc = "ADBE Vector Anchor" if pre != "ADBE " else "ADBE Anchor Point"
    t = {"a": val(get(anc)), "p": val(get(pre + "Position")), "s": val(get(pre + "Scale")), "r": val(get(rot), 1), "o": val(get(opa), 1)}
    return {k: v for k, v in t.items() if v != {"a": [0, 0], "s": [100, 100], "r": 0, "o": 100}.get(k)}

def path(s):
    return {"v": rnd(s.vertices), "i": rnd(s.in_tangents), "o": rnd(s.out_tangents), "c": 1 if s.closed else 0}

def shape_items(group):
    """the paths of a "contents" list, with how they are painted"""
    geo, fill, stroke, rep, sub = [], None, None, None, []
    for c in group.properties:
        if not getattr(c, "enabled", True): continue
        m = c.match_name
        if m == "ADBE Vector Group":
            it = shape_items(c.property("ADBE Vectors Group")); tr = transform(c.property("ADBE Vector Transform Group"))
            sub.append({"tr": tr, "l": it})
        elif m == "ADBE Vector Shape - Group":
            pr = c.property("ADBE Vector Shape")
            if pr.keyframes: geo.append({"t": "morph", "k": [[rnd(k.time), path(k.value)] for k in pr.keyframes]})
            else: geo.append({"t": "path", **path(pr.value)})
        elif m == "ADBE Vector Shape - Ellipse": geo.append({"t": "ell", "s": val(c.property("ADBE Vector Ellipse Size"))})
        elif m == "ADBE Vector Shape - Rect": geo.append({"t": "rect", "s": val(c.property("ADBE Vector Rect Size"))})
        elif m == "ADBE Vector Shape - Star":
            g = lambda n: c.property("ADBE Vector Star " + n).value
            geo.append({"t": "star", "poly": int(g("Type")) == 2, "n": int(g("Points")), "R": rnd(g("Outer Radius")), "r": rnd(g("Inner Radius")),
                        "oR": rnd(g("Outer Roundess") if False else c.property("ADBE Vector Star Outer Roundess").value), "rot": rnd(g("Rotation"))})
        elif m == "ADBE Vector Filter - RC": geo[-1]["round"] = rnd(c.property("ADBE Vector RoundCorner Radius").value)
        elif m == "ADBE Vector Graphic - Fill": fill = hexc(c.property("ADBE Vector Fill Color").value)
        elif m == "ADBE Vector Graphic - Stroke":
            w = c.property("ADBE Vector Stroke Width").value
            if w: stroke = [hexc(c.property("ADBE Vector Stroke Color").value), rnd(w)]
        elif m == "ADBE Vector Filter - Repeater":
            rep = [int(c.property("ADBE Vector Repeater Copies").value), rnd(c.property("ADBE Vector Repeater Transform").property("ADBE Vector Repeater Position").value[:2])]
    if geo:
        item = {"g": geo}
        if fill: item["f"] = fill
        if stroke: item["st"] = stroke
        if rep: item["rep"] = rep
        sub.append(item)
    return sub

def hexc(c): return "#%02x%02x%02x" % tuple(round(max(0, min(1, x)) * 255) for x in c[:3])

def effect_color(ex):
    m = re.search(r'effect\("([^"]+)"\)\("Color"\)', ex); return m.group(1) if m else None

def overlay(l):
    """the name of the story's colour that paints the whole layer (a colour-overlay style or a Fill effect)"""
    ls = l.property("ADBE Layer Styles")
    for s in (ls.properties if ls else []):
        if s.match_name == "solidFill/enabled" and s.enabled:
            for q in s.properties:
                if q.expression_enabled and effect_color(q.expression): return effect_color(q.expression)
    for e in (l.effects.properties if l.effects else []):
        if e.match_name == "ADBE Fill":
            for q in e.properties:
                if type(q).__name__ == "Property" and q.expression_enabled and effect_color(q.expression): return effect_color(q.expression)

SHAPE = {1: "sq", 2: "up", 3: "down", 4: "tri", 5: "round", 6: "smooth"}
def text(comp):
    l = comp.layers[0]; t = l.property("ADBE Text Properties"); td = t.property("ADBE Text Document").value; tr = transform(l.property("ADBE Transform Group"))
    r = {"s": td.text.replace("\r", "\n").rstrip("\n"), "px": rnd(td.font_size), "tk": rnd(td.tracking), "ld": rnd(td.leading), "p": tr.get("p", [comp.width / 2, comp.height / 2]), "a": tr.get("a", [0, 0]), "an": []}
    for an in t.property("ADBE Text Animators").properties:
        if not an.enabled: continue
        a = {}
        for sel in an.property("ADBE Text Selectors").properties:
            adv = sel.property("ADBE Text Range Advanced")
            off, start = sel.property("ADBE Text Percent Offset"), sel.property("ADBE Text Percent Start")
            a["by"] = {1: "c", 2: "c", 3: "w", 4: "l"}[int(adv.property("ADBE Text Range Type2").value)]
            a["sh"] = SHAPE[int(adv.property("ADBE Text Range Shape").value)]
            if off is not None and (off.keyframes or off.value): a["off"] = val(off, 1)
            if start is not None and start.keyframes: a["start"] = val(start, 1)
        for q in an.property("ADBE Text Animator Properties").properties:
            m = q.match_name
            if m == "ADBE Text Scale 3D": a["sc"] = rnd(q.value[0])
            elif m == "ADBE Text Position 3D": a["pos"] = rnd((q.keyframes[-1].value if q.keyframes else q.value)[:2])
            elif m == "ADBE Text Opacity": a["op"] = rnd(q.value)
            elif m == "ADBE Text Tracking Amount": a["trk"] = val(q, 1)
        r["an"].append(a)
    return r

def matte_of(l, order):
    for e in (l.effects.properties if l.effects else []):
        if e.match_name == "ADBE Set Matte3": return order(int(e.property("ADBE Set Matte3-0001").value) - 1)
    if l.has_track_matte: return order(l.track_matte_layer.index)

def shape_layer(l):
    return shape_items(l.property("ADBE Root Vectors Group"))

stories = []
for n in range(46, 51):
    c = comps["Influencer 02B - Story %d - Color" % n]
    layers = list(c.layers); names = [x.name for x in layers]
    ctrl = next(x for x in layers if x.name == "Color Control")
    col = {e.name: hexc(e.property("ADBE Color Control-0001").value) for e in ctrl.effects.properties}
    kept = [i for i, x in enumerate(layers) if x.name != "Color Control" and not x.name.startswith("Background")]
    out = []
    for i in reversed(kept):  # bottom first: the order they are painted in
        l = layers[i]; src = l.source
        e = {"i": i, "tr": transform(l.property("ADBE Transform Group"))}
        if l.in_point > 0: e["in"] = rnd(l.in_point)
        if l.start_time: e["st"] = rnd(l.start_time)
        if not l.enabled: e["off"] = 1
        if l.parent: e["par"] = l.parent.index
        mt = matte_of(l, lambda x: x)
        if mt is not None: e["matte"] = mt
        o = overlay(l)
        if o: e["col"] = o
        if src is None:
            e["k"] = "s"; e["sh"] = shape_layer(l)
        else:
            e["w"], e["h"] = src.width, src.height
            if " - Media " in src.name: e["k"] = "m"
            elif " - Text " in src.name: e["k"] = "t"; e["t"] = text(src)
            else:
                inner = src.layers[0]; e["k"] = "c"
                e["l"] = {"tr": transform(inner.property("ADBE Transform Group")), "sh": shape_layer(inner)}
        out.append(e)

    # the background: one of the Background comps, its flat colour replaced by the story's "Background Color 1"
    bg = comps[next(x for x in layers if x.name.startswith("Background")).source.name]
    bctrl = next(x for x in bg.layers if x.name == "Color_Control")
    bcol = {e.name: hexc(e.property("ADBE Color Control-0001").value) for e in bctrl.effects.properties}
    blobs = []
    for l in reversed(list(bg.layers)):
        if l.source is None: continue
        color = None
        ov = next((g for g in l.properties if g.match_name == "ADBE Layer Overrides"), None)
        for q in (ov.properties if ov else []):
            if q.expression_enabled: color = bcol.get(effect_color(q.expression))
        blobs.append({"src": l.source.name, "col": color or "#8a21b0", "tr": transform(l.property("ADBE Transform Group"))})
    burn = next(x for x in bg.layers if x.name == "burn")
    stories.append({"col": col, "l": out, "bg": blobs, "burn": [shape_layer(burn)[0]["l"][0]["f"] if False else "#fff263", 0.08]})

blob_src = {}
for name in sorted({b["src"] for s in stories for b in s["bg"]}):
    c = comps[name]; l = c.layers[0]
    blob_src[name] = {"w": c.width, "h": c.height, "tr": transform(l.property("ADBE Transform Group")), "sh": shape_layer(l)}

target = sys.argv[2]
block = ("/* REELS-DATA (reels_extract.py) */\nconst RE_DATA = " + json.dumps(stories, separators=(",", ":")) +
         ";\nconst RE_BLOBS = " + json.dumps(blob_src, separators=(",", ":")) + ";\n/* REELS-DATA end */\n")
s = open(target, encoding="utf-8", newline="").read()
pat = re.compile(r"/\* REELS-DATA \(reels_extract\.py\) \*/\n.*?/\* REELS-DATA end \*/\n", re.S)
assert pat.search(s), "no REELS-DATA markers in " + target
open(target, "w", encoding="utf-8", newline="").write(pat.sub(lambda _: block, s))
print("reels data", len(block))
