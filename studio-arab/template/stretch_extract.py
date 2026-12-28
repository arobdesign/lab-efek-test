"""Reads the four "Stretched Titles Animation Pack N Vertical" MOGRT files into ST_DATA / ST_EX for tpl.js (template 28).
usage: stretch_extract.py <folder holding 1.aep .. 4.aep, the AE projects unzipped from the packs> <tpl.js>
Needs py_aep. The After Effects expressions are plain JavaScript, so they are kept and run as functions: the geometry
is the original's own. The part of tpl.js between the STRETCH-DATA markers is replaced; safe to run again."""
import sys, re, json, py_aep

def rnd(v):
    if isinstance(v, float): return round(v, 3)
    if isinstance(v, (list, tuple)): return [rnd(x) for x in v]
    return v

EXPRS, INDEX = [], {}
HEAD = "function (thisComp, comp, value, time, wiggle, clamp, fromComp, createPath, effect, thisProperty) {"

def last_statement(code):
    """puts "return" before the last top-level statement, which is the value of an After Effects expression"""
    depth, cuts, quote = 0, [0], ""
    for i, ch in enumerate(code):
        if quote:
            if ch == quote: quote = ""
        elif ch in "\"'": quote = ch
        elif ch in "([{": depth += 1
        elif ch in ")]}":
            depth -= 1
            if depth == 0 and ch == "}": cuts.append(i + 1)
        elif ch == ";" and depth == 0: cuts.append(i + 1)
    end = code.rstrip().rstrip(";").rstrip()
    at = max(c for c in cuts if c < len(end))
    return end[:at] + " return " + end[at:].lstrip() + ";"

def func(code):
    code = " ".join(code.split())
    if code not in INDEX:
        INDEX[code] = len(EXPRS); EXPRS.append(HEAD + " " + last_statement(code) + " }")
    return INDEX[code]

def keys(pr, dims):
    ks, out = pr.keyframes, []
    spatial = "Position" in pr.match_name or "Anchor" in pr.match_name
    for i, k in enumerate(ks):
        v = k.value[:dims] if isinstance(k.value, (list, tuple)) else k.value
        e = [rnd(k.time), rnd(v)]
        if i + 1 < len(ks):
            n = ks[i + 1]; dt = n.time - k.time; o = k.out_temporal_ease; inn = n.in_temporal_ease
            v0 = k.value if isinstance(k.value, (list, tuple)) else [k.value]; v1 = n.value if isinstance(n.value, (list, tuple)) else [n.value]
            ez = []
            for d in range(dims if isinstance(k.value, (list, tuple)) else 1):
                if len(o) == 1 or spatial:
                    dist = sum((a - b) ** 2 for a, b in zip(v0, v1)) ** .5 if len(v0) > 1 else v1[0] - v0[0]; eo, ei = o[0], inn[0]
                else: dist = v1[d] - v0[d]; eo, ei = o[d], inn[d]
                x1, x2 = eo.influence / 100, 1 - ei.influence / 100
                if abs(dist) < 1e-6: ez.append([0, 0, 1, 1]); continue
                ez.append(rnd([x1, x1 * eo.speed * dt / dist, x2, 1 - (ei.influence / 100) * ei.speed * dt / dist]))
            e.append(ez)
        out.append(e)
    return out

COLOR = re.compile(r'effect\("([^"]+)"\)\("ADBE Color Control-0001"\)\s*;?\s*$')

def expr(pr): return pr.expression if getattr(pr, "expression_enabled", False) else ""

def val(pr, dims=2):
    """a property: a plain value, {k: keyframes} and/or {x: expression number, v: value under it}"""
    e = expr(pr)
    v = pr.value
    if isinstance(v, (list, tuple)): v = v[:dims]
    if pr.keyframes:
        r = {"k": keys(pr, dims)}
        if e: r["x"] = func(e)
        return r
    if e: return {"x": func(e), "v": rnd(v)}
    return rnd(v)

def color(pr):
    m = COLOR.search(expr(pr))
    if m: return m.group(1)
    return "#%02x%02x%02x" % tuple(round(max(0, min(1, c)) * 255) for c in pr.value[:3])

def sub(g, name):
    for c in g:
        if c.match_name == name: return c

def shapes(g):
    out = []
    for c in g:
        m = c.match_name
        get = lambda n, d=2: val(sub(c, n), d)
        if m == "ADBE Vector Group":
            node = {"t": "g", "i": shapes(sub(c, "ADBE Vectors Group"))}
            tr = sub(c, "ADBE Vector Transform Group")
            for key, n, d, df in (("a", "Anchor", 2, [0, 0]), ("p", "Position", 2, [0, 0]), ("s", "Scale", 2, [100, 100]), ("r", "Rotation", 1, 0), ("o", "Group Opacity", 1, 100)):
                pr = sub(tr, "ADBE Vector " + n)
                if pr is None: continue
                v = val(pr, d)
                if v != df: node[key] = v
            out.append(node)
        elif m == "ADBE Vector Shape - Rect":
            out.append({"t": "r", "s": get("ADBE Vector Rect Size"), "p": get("ADBE Vector Rect Position"), "rd": get("ADBE Vector Rect Roundness", 1)})
        elif m == "ADBE Vector Shape - Ellipse":
            out.append({"t": "e", "s": get("ADBE Vector Ellipse Size"), "p": get("ADBE Vector Ellipse Position")})
        elif m == "ADBE Vector Shape - Star":
            out.append({"t": "s", "n": int(sub(c, "ADBE Vector Star Points").value), "ri": rnd(sub(c, "ADBE Vector Star Inner Radius").value), "ro": rnd(sub(c, "ADBE Vector Star Outer Radius").value),
                        "p": get("ADBE Vector Star Position"), "r": rnd(sub(c, "ADBE Vector Star Rotation").value)})
        elif m == "ADBE Vector Shape - Group":
            pr = sub(c, "ADBE Vector Shape")
            if expr(pr): out.append({"t": "p", "x": func(expr(pr))})
            else:
                s = pr.value
                out.append({"t": "p", "d": rnd([[list(x)[:2] for x in s.vertices], [list(x)[:2] for x in s.in_tangents], [list(x)[:2] for x in s.out_tangents], int(s.closed)])})
        elif m == "ADBE Vector Graphic - Fill":
            out.append({"t": "f", "c": color(sub(c, "ADBE Vector Fill Color"))})
        elif m == "ADBE Vector Graphic - Stroke":
            out.append({"t": "k", "c": color(sub(c, "ADBE Vector Stroke Color")), "w": rnd(sub(c, "ADBE Vector Stroke Width").value)})
        else: raise Exception("shape " + m)
    return out

def text(l):
    tp = l.property("ADBE Text Properties")
    pr = tp.property("ADBE Text Document"); d = pr.value
    t = {"s": d.text.replace("\r", "\n"), "f": "a" if d.font.startswith("Archivo") else "i", "px": rnd(d.font_size), "tk": rnd(d.tracking), "ld": rnd(d.leading), "j": {7413: 0, 7414: 1, 7415: 2}[int(d.justification)]}
    masks = list(l.property("ADBE Mask Parade"))
    if masks:
        s = masks[0].property("ADBE Mask Shape").value
        pts = [list(x)[:2] for x in s.vertices]
        t["ring"] = rnd(max(abs(p[0]) for p in pts))
        po = sub(tp, "ADBE Text Path Options")
        lm = sub(po, "ADBE Text Last Margin")
        t["lm"] = rnd(lm.value) if lm is not None else 0
    an = []
    for a in tp.property("ADBE Text Animators"):
        o = {}
        for x in a.property("ADBE Text Animator Properties"):
            m = x.match_name[10:]
            if m == "Opacity" and x.is_modified: o["o"] = 1
            elif m == "Position 3D" and x.is_modified: o["p"] = rnd(x.value[:2])
            elif m == "Scale 3D" and x.is_modified: o["sc"] = 1
        for s in a.property("ADBE Text Selectors"):
            def find(g, n):
                for c in g:
                    if c.match_name == n: return c
                    if not hasattr(c, "keyframes"):
                        r = find(c, n)
                        if r is not None: return r
            start = find(s, "ADBE Text Percent Start"); adv = find(s, "ADBE Text Range Type2")
            if start is None or not start.keyframes: continue
            o["start"] = {"k": keys(start, 1)}
            end = find(s, "ADBE Text Percent End")
            o["end"] = rnd(end.value) if end is not None and end.is_modified else 100
            o["by"] = "w" if adv is not None and int(adv.value) == 3 else "c"
        if "start" in o: an.append(o)
    t["an"] = an
    return t

def control(e):
    v = [p for p in e if re.match(r"ADBE (Color|Slider|Point) Control-0001$", p.match_name)][0].value
    if e.match_name == "ADBE Color Control": return "#%02x%02x%02x" % tuple(round(x * 255) for x in v[:3])
    return rnd(v if not isinstance(v, (list, tuple)) else v[:2])

def layer(l, names):
    o = {"n": l.name}
    if l.start_time: o["st"] = rnd(l.start_time)
    if not l.enabled: o["off"] = 1
    if int(l.track_matte_type) != 5012:
        assert int(l.track_matte_type) == 5013
        o["matte"] = names.index(l.track_matte_layer.name)
    if l.parent is not None: raise Exception("parent " + l.name)
    g = l.property("ADBE Transform Group")
    tr = {}
    for key, n, d in (("a", "ADBE Anchor Point", 2), ("p", "ADBE Position", 2), ("s", "ADBE Scale", 2), ("r", "ADBE Rotate Z", 1), ("o", "ADBE Opacity", 1)):
        pr = g.property(n)
        if pr is None or not (pr.keyframes or expr(pr) or pr.is_modified): continue
        tr[key] = val(pr, d)
    o["tr"] = tr
    lt, src = type(l).__name__, getattr(l, "source", None)
    fx = list(l.property("ADBE Effect Parade"))
    for e in fx:
        if e.match_name == "ADBE Fill": o["fill"] = color(sub(e, "ADBE Fill-0002"))
        elif e.match_name == "ADBE Corner Pin":
            o["pin"] = [func(expr(sub(e, "ADBE Corner Pin-000%d" % i))) for i in (1, 2, 3, 4)]
        elif e.match_name == "ADBE Slider Control": o.setdefault("fx", {})[e.name] = control(e)
    if lt == "ShapeLayer": o["k"] = "s"; o["sh"] = shapes(l.property("ADBE Root Vectors Group"))
    elif lt == "TextLayer": o["k"] = "t"; o["t"] = text(l)
    elif src is not None and type(src).__name__ == "CompItem":
        m = re.match(r"Final \d Image (\d) Vertical$", src.name)
        if m: o["k"] = "i"; o["img"] = int(m[1]); o["w"], o["h"] = src.width, src.height
        else: o["k"] = "c"; o["c"] = src.name
    else: o["k"] = "n"  # nulls (the corner points of the grid) and the controls layer
    return o

folder, target = sys.argv[1], sys.argv[2]
designs = []
for n in (1, 2, 3, 4):
    p = py_aep.parse(f"{folder}/{n}.aep").project
    items = p.items.values() if isinstance(p.items, dict) else p.items
    comps = {it.name: it for it in items if type(it).__name__ == "CompItem"}
    D = {"col": {}, "ctl": {}, "c": {}}
    for e in comps[f"Color {n} Vertical"].layers[0].property("ADBE Effect Parade"):
        (D["col"] if e.match_name == "ADBE Color Control" else D["ctl"])[e.name] = control(e)
    def walk(name):
        if name in D["c"]: return
        c = comps[name]; ls = list(c.layers); names = [l.name for l in ls]
        assert len(set(names)) == len(names), name
        D["c"][name] = C = {"w": c.width, "h": c.height, "l": [layer(l, names) for l in ls]}
        for l in C["l"]:
            if l["k"] == "c": walk(l["c"])
    walk(f"Final {n} Vertical")
    D["root"] = f"Final {n} Vertical"
    designs.append(D)

block = ("/* STRETCH-DATA (stretch_extract.py) */\nconst ST_DATA = " + json.dumps(designs, separators=(",", ":"), ensure_ascii=False)
         + ";\nconst ST_EX = [\n" + ",\n".join(EXPRS) + ",\n];\n/* STRETCH-DATA end */\n")
s = open(target, encoding="utf-8", newline="").read()
pat = re.compile(r"/\* STRETCH-DATA \(stretch_extract\.py\) \*/\n.*?/\* STRETCH-DATA end \*/\n", re.S)
assert pat.search(s), "no STRETCH-DATA markers in " + target
open(target, "w", encoding="utf-8", newline="").write(pat.sub(lambda _: block, s))
print(len(EXPRS), "expressions,", len(block), "bytes")
