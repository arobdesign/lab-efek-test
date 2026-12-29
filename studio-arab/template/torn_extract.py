# Torn Paper Social Stories: After Effects project -> torn_data.json (what torn.js draws).
# usage: python3 torn_extract.py "Torn Paper Social Stories.aep" torn_data.json
import py_aep, sys, json, re
pr = py_aep.parse(sys.argv[1]).project
comps = list(pr.compositions)
COL = ["Color BG 1", "Color BG 2", "Color 1", "Color 2", "Color 3", "Color 4", "Color 5"]
def R(v):
    if isinstance(v, (list, tuple)): return [R(x) for x in v]
    if isinstance(v, float): return round(v, 3)
    return v
def ease(e): return [R(float(e.speed)), R(float(e.influence))]
def prop(p, dims=None):
    """static value, or {k:[[t,v,out,in,easeIn,easeOut]],loop}"""
    cut = lambda v: v[:dims] if dims and isinstance(v, (list, tuple)) else v
    if not p.keyframes:
        e = (getattr(p, "expression", "") or "") if getattr(p, "expression_enabled", False) else ""
        m = re.match(r"\s*wiggle\(([\d.]+),\s*([\d.]+)\)", e)
        if m: return {"v": R(cut(p.value)), "wig": [float(m[1]), float(m[2])]}
        m = re.search(r"posterizeTime\(6\);\s*s = random\(([\d.]+),([\d.]+)\)", e)
        if m: return {"v": R(cut(p.value)), "rnd": [float(m[1]), float(m[2])]}
        m = re.match(r"\s*value \+ \[0, -time\*([\d.]+)\]", e)
        if m: return {"v": R(cut(p.value)), "drift": [0, -float(m[1])]}
        return R(cut(p.value))
    ks = [[R(k.time), R(cut(k.value)), int(k.out_interpolation_type), int(k.in_interpolation_type),
           ease(k.in_temporal_ease[0]), ease(k.out_temporal_ease[0])] for k in p.keyframes]
    o = {"k": ks}
    if p.expression and p.expression_enabled and "loopOut" in p.expression: o["loop"] = 1
    return o
def colour(p):
    if p.expression and p.expression_enabled:
        for i, n in enumerate(COL):
            if '"%s"' % n in p.expression: return i
        m = re.search(r'effect\("Shape (\d)"\)', p.expression)
        if m: return int(m[1]) - 1
    return R(p.value[:3])
def get(g, name):
    for p in g:
        if p.match_name == name: return p
def path(s):
    return {"c": int(s.closed), "v": R([list(v) for v in s.vertices]), "i": R([list(v) for v in s.in_tangents]), "o": R([list(v) for v in s.out_tangents])}
def shapes(group):
    out = []
    for p in group:
        if not p.enabled: continue
        m = p.match_name
        if m == "ADBE Vector Group":
            t = get(p, "ADBE Vector Transform Group")
            out.append({"t": "g", "items": shapes(get(p, "ADBE Vectors Group")), "a": prop(get(t, "ADBE Vector Anchor"), 2),
                        "p": prop(get(t, "ADBE Vector Position"), 2), "s": prop(get(t, "ADBE Vector Scale"), 2),
                        "r": prop(get(t, "ADBE Vector Rotation")), "o": prop(get(t, "ADBE Vector Group Opacity"))})
        elif m == "ADBE Vector Shape - Group":
            out.append({"t": "path", **path(get(p, "ADBE Vector Shape").value)})
        elif m == "ADBE Vector Shape - Rect":
            out.append({"t": "rect", "size": prop(get(p, "ADBE Vector Rect Size")), "p": prop(get(p, "ADBE Vector Rect Position")), "round": prop(get(p, "ADBE Vector Rect Roundness"))})
        elif m == "ADBE Vector Graphic - Fill":
            out.append({"t": "fill", "c": colour(get(p, "ADBE Vector Fill Color")), "o": prop(get(p, "ADBE Vector Fill Opacity"))})
        elif m == "ADBE Vector Graphic - Stroke":
            d = get(p, "ADBE Vector Stroke Dashes")
            dash = [R(x.value) for x in d if x.match_name.startswith(("ADBE Vector Stroke Dash ", "ADBE Vector Stroke Gap")) and x.is_modified] if d is not None else []
            out.append({"t": "stroke", "c": colour(get(p, "ADBE Vector Stroke Color")), "w": prop(get(p, "ADBE Vector Stroke Width")),
                        "cap": int(get(p, "ADBE Vector Stroke Line Cap").value), "join": int(get(p, "ADBE Vector Stroke Line Join").value), "dash": dash})
        elif m == "ADBE Vector Filter - Trim":
            out.append({"t": "trim", "s": prop(get(p, "ADBE Vector Trim Start")), "e": prop(get(p, "ADBE Vector Trim End"))})
        elif m == "ADBE Vector Filter - Merge":
            out.append({"t": "merge", "mode": int(get(p, "ADBE Vector Merge Type").value)})
    return out
def effects(l):
    fx = {}
    E = get(l, "ADBE Effect Parade")
    for e in (E or []):
        if not e.enabled: continue
        if e.match_name == "ADBE Fill": fx["fill"] = colour(get(e, "ADBE Fill-0002"))
        if e.match_name == "ADBE Drop Shadow":
            v = lambda n: get(e, "ADBE Drop Shadow-000%d" % n)
            fx["shadow"] = [colour(v(1)), R(v(2).value / 255), R(v(3).value), R(v(4).value), R(v(5).value)]
    return fx
def text(l):
    T = get(l, "ADBE Text Properties"); d = get(T, "ADBE Text Document")
    doc = d.value
    o = {"s": doc.text.replace("\r", "\n"), "font": doc.font, "size": R(doc.font_size), "fill": R(list(doc.fill_color)[:3]),
         "just": int(doc.justification), "track": doc.tracking, "lead": R(doc.leading)}
    if getattr(doc, "box_text", False): o["box"] = R(list(doc.box_text_size) + list(doc.box_text_pos))
    if d.expression and d.expression_enabled and 'thisComp.layer("' in d.expression: o["ref"] = d.expression.split('layer("')[1].split('"')[0]
    for an in get(T, "ADBE Text Animators"):
        sel = list(get(an, "ADBE Text Selectors")); pp = get(an, "ADBE Text Animator Properties")
        if not sel: continue
        names = {p.match_name: p for p in pp}
        if an.name.startswith("WIGGLE"): o["jit"] = 1; continue
        if "Expressible" in sel[0].match_name and an.name.startswith("AC IN"):
            mk = [k.time for k in (getattr(l.marker, "keyframes", None) or []) if getattr(k.value, "comment", "") == "TR In"]
            c = {}
            for e in get(l, "ADBE Effect Parade"):
                if "MHAC" in e.match_name: c = {x.name: x.value for x in e if hasattr(x, "value") and x.is_modified}
            if mk: o["acin"] = [R(mk[0] - l.in_point), int(c.get("Reversed Order", 0)), int(c.get("Randomized Order", 0)), c.get("Frequency", 100) / 100, c.get("Position", [0, 0])[1]]
        elif "Expressible" in sel[0].match_name:
            ex = next((p.expression for p in sel[0] if p.expression and "delay" in p.expression), "")
            if ex:
                pos = names.get("ADBE Text Position 3D")
                o["pop"] = {"delay": float(ex.split("delay =")[1].split(";")[0]), "y": R(pos.value[1]) if pos else 0, "x": R(pos.value[0]) if pos else 0}
        else:
            st = get(sel[0], "ADBE Text Percent Start")
            op = names.get("ADBE Text Opacity")
            if st is not None and st.keyframes and op is not None and op.value == 0: o["reveal"] = prop(st)
            tr = names.get("ADBE Text Tracking Amount")
            if tr is not None and tr.keyframes: o["trackAnim"] = prop(tr)
    return o
def leaf(c): return len(c.layers) == 1 and getattr(c.layers[0], "source", None) is not None and c.layers[0].source.name.startswith("DELETE")
ids = {c.id: "c%d" % i for i, c in enumerate(comps)}
out = {"comps": {}, "palette": []}
out_names = {ids[c.id]: c.name for c in comps}
sticker = set()
for c in comps:
    if leaf(c): continue
    layers = list(c.layers)
    idx = {l.id: i for i, l in enumerate(layers)}
    L = []
    for l in layers:
        o = {"n": l.name, "in": R(l.in_point), "out": R(l.out_point), "st": R(l.start_time), "on": int(bool(l.enabled))}
        t = l.transform
        bm = getattr(l, "blending_mode", None)
        if bm is not None and int(bm) == 5227: o["blend"] = "soft-light"
        if get(l, "ADBE Effect Parade") is not None and any(e.enabled and e.match_name == "ADBE HUE SATURATION" for e in get(l, "ADBE Effect Parade")): o["gray"] = 1
        o["a"] = prop(t.anchor_point, 2); o["p"] = prop(t.position, 2); o["s"] = prop(t.scale, 2); o["r"] = prop(t.rotation); o["o"] = prop(t.opacity)
        if l.parent is not None: o["par"] = idx[l.parent.id]
        if int(l.track_matte_type) != 5012 and l.track_matte_layer is not None: o["matte"] = idx[l.track_matte_layer.id]; o["inv"] = int(int(l.track_matte_type) == 5014)
        o["fx"] = effects(l)
        kind = type(l).__name__
        if kind == "TextLayer": o["type"] = "text"; o["text"] = text(l)
        elif kind == "ShapeLayer": o["type"] = "shape"; o["shapes"] = shapes(get(l, "ADBE Root Vectors Group"))
        else:
            src = l.source
            o["w"], o["h"] = src.width, src.height
            if src.id in ids and leaf(src): o["type"] = "media"
            elif src.id in ids: o["type"] = "comp"; o["src"] = ids[src.id]
            elif src.name.startswith("Paper") or src.name == "TEXTURE.png": o["type"] = "paper"
            elif src.name.lower().startswith("asset"): o["type"] = "img"; o["file"] = "b" + src.name.split()[1].split(".")[0]
            elif src.name.startswith("DELETE"): o["type"] = "media"
            elif hasattr(src, "main_source") and hasattr(src.main_source, "color"):
                o["type"] = "solid"; o["color"] = R(list(src.main_source.color)[:3])
                if src.name.startswith(("Control", "CHANGE COLOR")): o["type"] = "null"
            else: o["type"] = "null"
        L.append(o)
    for o in L:  # a "v2" copy under a picture is its hand-cut paper outline: the studio cuts its own
        if o["type"] == "comp" and "par" in o and out_names.get(o["src"], "").endswith(" v2"): o["on"] = 0; sticker.add(L[o["par"]]["src"])
    out["comps"][ids[c.id]] = {"name": c.name, "w": c.width, "h": c.height, "d": R(c.duration), "layers": L}
    if c.name == "All Stories":
        out["stories"] = [ids[l.source.id] for l in sorted([l for l in layers if l.name.startswith("Stories")], key=lambda l: l.in_point)]
    for l in layers:
        if l.name.startswith("CHANGE COLOR"):
            E = get(l, "ADBE Effect Parade")
            out["palette"] = [R(get(e, "ADBE Color Control-0001").value[:3]) for e in E]
for i in sticker: out["comps"][i]["sticker"] = 1
json.dump(out, open(sys.argv[2], "w"), separators=(",", ":"), ensure_ascii=False)
