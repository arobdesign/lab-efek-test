# After Effects readers (project, keyframes, values, transforms, paths); startup_extract.py runs this inside its own names.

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
