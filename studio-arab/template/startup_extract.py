"""Reads the "Business Startup" After Effects project (five 1080x1920 story designs) into BZ_DATA for tpl.js (template 30).
usage: startup_extract.py <Business Startup.aep> <tpl.js>
Needs py_aep. Layers, shapes, keyframes, text animators and colours are the project's own numbers. The part of tpl.js between
the STARTUP-DATA markers is replaced; safe to run again."""
import sys, re, json, pathlib, py_aep

# the keyframe, transform and colour readers are the ones reels_extract.py has (the part of it above its shape reader)
exec((pathlib.Path(__file__).parent / "reels_extract.py").read_text().split("\ndef shape_items")[0].split('import sys, re, json, py_aep\n')[1])

def hexc(c): return "#%02x%02x%02x" % tuple(round(max(0, min(1, x)) * 255) for x in c[:3])
def sub(g, name): return next((c for c in g.properties if c.match_name == name), None)
def on(c): return getattr(c, "enabled", True)

def shapes(group, extra):
    """a "contents" list: sub-groups, and its own paths with their paint; trim and repeater are noted in extra / on the list"""
    geo, fill, stroke, out, rep = [], None, None, [], None
    for c in group.properties:
        if not on(c): continue
        m = c.match_name
        if m == "ADBE Vector Group":
            out.append({"tr": transform(c.property("ADBE Vector Transform Group")), "l": shapes(c.property("ADBE Vectors Group"), extra)})
        elif m == "ADBE Vector Shape - Group": geo.append({"t": "path", **path(c.property("ADBE Vector Shape").value)})
        elif m == "ADBE Vector Shape - Ellipse": geo.append({"t": "ell", "s": val(c.property("ADBE Vector Ellipse Size"))})
        elif m == "ADBE Vector Shape - Rect":
            geo.append({"t": "rect", "s": val(c.property("ADBE Vector Rect Size")), "round": rnd(c.property("ADBE Vector Rect Roundness").value)})
        elif m == "ADBE Vector Graphic - Fill": fill = hexc(c.property("ADBE Vector Fill Color").value)
        elif m == "ADBE Vector Graphic - Stroke":
            w = c.property("ADBE Vector Stroke Width").value
            if w: stroke = [hexc(c.property("ADBE Vector Stroke Color").value), rnd(w)]
        elif m == "ADBE Vector Filter - Repeater":
            t = c.property("ADBE Vector Repeater Transform")
            rep = [int(c.property("ADBE Vector Repeater Copies").value), rnd(t.property("ADBE Vector Repeater Position").value[:2]), rnd(t.property("ADBE Vector Repeater Rotation").value)]
        elif m == "ADBE Vector Filter - Trim":
            extra["trim"] = {k: val(c.property("ADBE Vector Trim " + n), 1) for k, n in (("s", "Start"), ("e", "End"), ("o", "Offset"))}
    if geo:
        item = {"g": geo}
        if fill: item["f"] = fill
        if stroke: item["st"] = stroke
        out.append(item)
    return [{"rep": rep, "tr": {}, "l": out}] if rep else out

def colour_name(ex):
    m = re.search(r'effect\("([^"]+)"\)\("Color"\)', ex or ""); return m.group(1) if m else None

def effect_list(l):
    g = sub(l, "ADBE Effect Parade"); return [e for e in (g.properties if g else []) if on(e)]
def effects(l): return {e.match_name: e for e in effect_list(l)}  # one of each kind is enough for a layer's own effects

SHAPE = {1: "sq", 2: "up", 3: "down", 4: "tri", 5: "round", 6: "smooth"}
def text(l, fx):
    t = l.property("ADBE Text Properties"); td = t.property("ADBE Text Document").value
    r = {"s": td.text.replace("\r", "\n").rstrip("\n"), "px": rnd(td.font_size), "tk": rnd(td.tracking), "ld": rnd(td.leading),
         "f": "k" if td.font.startswith("Kanit") else "v", "j": {7413: 0, 7414: 1, 7415: 2}[int(td.justification)], "an": []}
    if td.box_text: r["box"] = rnd(list(td.box_text_pos) + list(td.box_text_size))
    # how After Effects set the lines: the narrowing of the letters, the first baseline and the widest line (optical kerning included)
    b = td.baseline_locs
    r["hs"], r["bl"], r["w"] = rnd(td.horizontal_scale), rnd(b[1]), rnd(max(b[i + 2] - b[i] for i in range(0, len(b), 4)))
    anims = sub(t, "ADBE Text Animators")
    for an in (anims.properties if anims else []):
        if not on(an): continue
        a = {"by": "c"}
        for sel in sub(an, "ADBE Text Selectors").properties:
            adv = sub(sel, "ADBE Text Range Advanced"); off = sub(sel, "ADBE Text Percent Offset")
            if adv is None: continue
            kind, shape = sub(adv, "ADBE Text Range Type2"), sub(adv, "ADBE Text Range Shape")
            if kind is not None: a["by"] = {1: "c", 2: "c", 3: "w", 4: "l"}[int(kind.value)]
            a["sh"] = SHAPE[int(shape.value)] if shape is not None else "sq"
            if off is not None and off.expression_enabled and "Math.sin" in off.expression:
                a["wave"] = rnd(fx["ADBE Slider Control"].properties[0].value)
            elif off is not None and off.keyframes: a["off"] = val(off, 1)
        for q in sub(an, "ADBE Text Animator Properties").properties:
            m = q.match_name
            if not q.is_modified and not q.keyframes: continue
            if m == "ADBE Text Scale 3D": a["sc"] = rnd(q.value[:2])
            elif m == "ADBE Text Position 3D": a["pos"] = rnd(q.value[:2])
            elif m == "ADBE Text Opacity": a["op"] = rnd(q.value)
            elif m == "ADBE Text Tracking Amount": a["trk"] = rnd(q.value)
            elif m == "ADBE Text Skew": a["skew"] = rnd(q.value)
        r["an"].append(a)
    return r

def design(c):
    layers = list(c.layers); index = {l.index: n for n, l in enumerate(layers)}
    col, out, point = {}, [], {}
    for l in layers:
        if l.name in ("Change Color", "Position Control"):
            for e in effect_list(l):
                v = e.properties[0].value
                if l.name == "Change Color": col[e.name] = hexc(v)
                else: point[e.name] = rnd(v[:2])
    for n in range(len(layers) - 1, -1, -1):  # bottom first: the order they are painted in
        l = layers[n]
        if l.name in ("Change Color", "Position Control"): continue
        kind = type(l).__name__; fx = effects(l); tg = l.property("ADBE Transform Group")
        e = {"i": n, "tr": transform(tg)}
        if l.in_point > 0: e["in"] = rnd(l.in_point)
        if not l.enabled: e["off"] = 1
        if l.parent: e["par"] = index[l.parent.index]
        if int(l.track_matte_type or 5012) != 5012: e["matte"] = index[l.track_matte_layer.index]
        if "ADBE Fill" in fx:
            for q in fx["ADBE Fill"].properties:
                if type(q).__name__ == "Property" and colour_name(q.expression): e["col"] = colour_name(q.expression)
        pos = tg.property("ADBE Position")
        if pos.expression_enabled and "Position Control" in pos.expression: e["tr"]["p"] = point["circle doodle"]
        if pos.expression_enabled and "wiggle" in pos.expression: e["tr"]["p"] = val(pos)
        rot = tg.property("ADBE Rotate Z")
        m = re.search(r"time\s*\*\s*([\d.]+)", rot.expression if rot.expression_enabled else "")
        if m: e["spin"] = float(m.group(1))
        if "ADBE 4ColorGradient" in fx:
            g = fx["ADBE 4ColorGradient"]; get = lambda k: sub(g, "ADBE 4ColorGradient-%04d" % k)
            e["grad"] = []
            for k in (1, 3, 5, 7):
                p, q = get(k), get(k + 1)
                e["grad"].append([val(p) if p is not None else [[108, 192], [972, 192], [108, 1728], [972, 1728]][k // 2], colour_name(q.expression) if q.expression_enabled else hexc(q.value)])
        if "ADBE Radial Wipe" in fx:
            w = fx["ADBE Radial Wipe"]
            e["wipe"] = [val(sub(w, "ADBE Radial Wipe-0001"), 1), rnd(sub(w, "ADBE Radial Wipe-0002").value), rnd(sub(w, "ADBE Radial Wipe-0003").value[:2])]
        masks = sub(l, "ADBE Mask Parade")
        for mk in (masks.properties if masks else []):
            v = sub(mk, "ADBE Mask Shape").value.vertices; ys = [p[1] for p in v]
            e["mask"] = rnd([min(ys), max(ys), sub(mk, "ADBE Mask Feather").value[1]]) + [1 if mk.inverted else 0]
        if kind == "TextLayer": e["k"] = "t"; e["t"] = text(l, fx)
        elif kind == "ShapeLayer":
            e["k"] = "s"; extra = {}; e["sh"] = shapes(l.property("ADBE Root Vectors Group"), extra); e.update(extra)
        elif l.source is not None and "placeholder" in l.source.name: e["k"] = "m"; e["w"], e["h"] = l.source.width, l.source.height
        else: e["k"] = "n"
        out.append(e)
    return {"col": col, "l": out}

comps = {c.name: c for c in p.compositions}
data = [design(comps["template %d" % n]) for n in range(1, 6)]
target = sys.argv[2]
block = "/* STARTUP-DATA (startup_extract.py) */\nconst BZ_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n/* STARTUP-DATA end */\n"
s = open(target, encoding="utf-8", newline="").read()
pat = re.compile(r"/\* STARTUP-DATA \(startup_extract\.py\) \*/\n.*?/\* STARTUP-DATA end \*/\n", re.S)
assert pat.search(s), "no STARTUP-DATA markers in " + target
open(target, "w", encoding="utf-8", newline="").write(pat.sub(lambda _: block, s))
print("startup data", len(block))
