"""Reads "Liquid Typography.prproj" (4 scenes) into data.json and packs each scene's clips into one portrait atlas video.
usage: liquid_extract.py "<Premiere Pro folder>" <out folder> [--video]
data.json is the LQ_DATA constant in tpl.js; <out>/liquid/ goes to studio-arab/liquid/.
liquid/poster.jpg (360x640) is a finished frame of scene 1, saved from the studio. Then: inject.py studio.html studio.html, liquidcard.py studio.html.

Atlas (2880x1920): top row, 720x1280 each: blocks colour, liquid colour, blocks alpha, liquid alpha.
Bottom row, 360x640 each: background, mask 1, mask 2, mask 3 (text is hidden where a mask is white)."""
import sys, os, re, gzip, json, math, subprocess
import xml.etree.ElementTree as ET
SRC, OUT = sys.argv[1], sys.argv[2]
A = os.path.join(SRC, "Assets")
CROP_X, CROP_W = 1312, 1215        # the middle 9:16 of the 3840x2160 frame
STEP = 4                           # keyframes kept: every 4th frame (30 fps)
r = ET.fromstring(gzip.open(os.path.join(SRC, "Liquid Typography.prproj")).read())
ids = {e.get("ObjectID"): e for e in r if e.get("ObjectID")}
uids = {e.get("ObjectUID"): e for e in r if e.get("ObjectUID")}
def get(el):
    if el is None: return None
    if el.get("ObjectRef"): return ids.get(el.get("ObjectRef"))
    if el.get("ObjectURef"): return uids.get(el.get("ObjectURef"))
def T(t): return int(t) / 254016000000
def params(comp):
    d = {}
    for p in comp.findall(".//Params/Param"):
        q = get(p)
        if q is None: continue
        kf, sk = q.findtext("Keyframes"), q.findtext("StartKeyframe") or ""
        if kf: d[q.findtext("Name")] = [(T(k.split(",")[0]), k.split(",")[1]) for k in kf.split(";") if k]
        else: d[q.findtext("Name")] = sk.split(",")[1] if "," in sk else q.findtext("CurrentValue")
    return d
seqs = {}
for s in r.findall("Sequence"):
    for tg in s.findall(".//TrackGroups/TrackGroup"):
        g = get(tg.find("Second"))
        if g is None or g.tag != "VideoTrackGroup": continue
        w, h = map(int, g.findtext(".//FrameRect").split(",")[2:])
        clips = []
        for i, t in enumerate(g.findall(".//Tracks/Track")):
            for ci in get(t).findall(".//ClipItems/TrackItems/TrackItem"):
                c = get(ci); sub = get(c.find(".//ClipTrackItem/SubClip"))
                ch = get(c.find(".//ClipTrackItem/ComponentOwner/Components")); fx = {}
                if ch is not None:
                    for comp in ch.findall(".//ComponentChain/Components/Component"):
                        k = get(comp); fx[(k.findtext("MatchName") or "?").replace("AE.ADBE ", "")] = params(k)
                clips.append((i + 1, sub.findtext("Name"), fx))
        seqs[s.findtext("Name")] = (w, h, clips)

def pt(v): return [float(x) for x in v.split(":")]
def at(v, t):
    if not isinstance(v, list): return pt(v)
    return pt(min(v, key=lambda k: abs(k[0] - t))[1])
def rot(x, y, deg):
    a = math.radians(deg); return x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)
def homography(src, dst):
    M = []
    for (x, y), (u, v) in zip(src, dst):
        M += [[x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]]
    for c in range(8):
        p = max(range(c, 8), key=lambda i: abs(M[i][c])); M[c], M[p] = M[p], M[c]
        for i in range(8):
            if i != c:
                f = M[i][c] / M[c][c]; M[i] = [a - f * b for a, b in zip(M[i], M[c])]
    return [M[i][8] / M[i][i] for i in range(8)] + [1]

# the words belong to the first of each pair or four of identical strips; the others are copies of it
WORDS = {1: {(1, 4): "SMOOTH STICKY MOTION", (5, 8): "ENDLESS GLOSSY FLOW"},
         2: {(1,): "TASTE PURE CARAMEL SWEETNESS", (3,): "TASTE PURE CARAMEL SWEETNESS", (2,): "STAY SWEET AND KEEP IT STICKY", (4,): "STAY SWEET AND KEEP IT STICKY",
             (5,): "A LITTLE WAVE OF FRESH ENERGY", (7,): "A LITTLE WAVE OF FRESH ENERGY", (6,): "A LITTLE TASTE OF LIQUID HONEY", (8,): "A LITTLE TASTE OF LIQUID HONEY",
             (9,): "LOST INSIDE A WORLD OF PURE IMAGINATION", (10,): "LOST INSIDE A WORLD OF PURE IMAGINATION", (11,): "DRIPPING WITH THE SWEETNESS OF CARAMEL", (12,): "DRIPPING WITH THE SWEETNESS OF CARAMEL"},
         3: {(1,): "STAY FRESH", (3,): "STAY FRESH", (2,): "FRESHENING", (4,): "FRESHENING", (5,): "BREATHE IN FRESH AIR", (7,): "BREATHE IN FRESH AIR",
             (6,): "ENJOY THE FRESHNESS", (8,): "ENJOY THE FRESHNESS", (9,): "GOLDEN MOMENTS", (11,): "GOLDEN MOMENTS", (10,): "ENDLESS SUMMER", (12,): "ENDLESS SUMMER"},
         4: {(1, 3): "GO BIG OR GO HOME", (2, 4): "BORN TO STAND OUT", (5, 6, 7, 8): "NOTHING BUT GOOD VIBRATIONS", (9, 10, 11, 12): "STICKY AND GLOSSY GOO", (13, 14, 15, 16): "STICKY AND GLOSSY EVERYWHERE"}}
def words(n, i):
    for keys, s in WORDS[n].items():
        if n == 1 and keys[0] <= i <= keys[1]: return s
        if n != 1 and i in keys: return s
    raise KeyError((n, i))

def matte_bit(fx, nestclips):
    m = fx.get("Legacy Key Track Matte")
    if not m: return 0
    name = next(nm for tr, nm, _ in nestclips if tr == int(m["Matte:"]))
    mm = re.search(r"Mask(?:_(\d))?\.mp4", name)
    return 1 << (int(mm[1] or 1) - 1)

def walk(name, bits, out):
    for tr, nm, fx in seqs[name][2]:
        if re.match(r"S0\d\.Text\d\d\.Tracking", nm): out.append((nm, bits, fx))
        elif nm in seqs and ("Text" in nm or "Bloks" in nm): walk(nm, bits | matte_bit(fx, seqs[name][2]), out)

scenes = []
for n in range(1, 5):
    found = []; walk(f"Scene 0{n} Nest", 0, found)
    strips = []
    for nm, bits, fx in found:
        TW, TH, inner = seqs[nm]; _, txt, ifx = inner[0]; lw, lh, g = seqs[txt]
        im = ifx.get("Motion", {}); anchor = pt(im.get("Anchor Point", "0.5:0.5")); ipos = pt(im.get("Position", "0.5:0.5")); irot = float(im.get("Rotation", "0"))
        rect = [(0, 0), (lw, 0), (lw, lh), (0, lh)]
        inTrack = []
        for u, v in rect:
            x, y = rot(u - anchor[0] * lw, v - anchor[1] * lh, irot); inTrack.append((ipos[0] * TW + x, ipos[1] * TH + y))
        pin = fx["Corner Pin"]; phi = float(fx.get("Motion", {}).get("Rotation", "0"))
        frames = []
        for f in list(range(0, 300, STEP)) + [299]:
            t = f / 30
            c = [at(pin[k], t) for k in ("Upper Left", "Upper Right", "Lower Right", "Lower Left")]
            H = homography([(0, 0), (TW, 0), (TW, TH), (0, TH)], [(x * TW, y * TH) for x, y in c])
            q = []
            for x, y in inTrack:
                w = H[6] * x + H[7] * y + H[8]; assert w > 0, (nm, f)
                px, py = (H[0] * x + H[1] * y + H[2]) / w, (H[3] * x + H[4] * y + H[5]) / w
                dx, dy = rot(px - TW / 2, py - TH / 2, phi); q += [round(1920 + dx - CROP_X), round(1080 + dy)]
            frames.append(q)
        op = fx.get("Opacity", {}).get("Opacity", "100")
        # visible spans, in seconds (opacity jumps between 0 and 100 within one frame)
        spans, on = [], None
        for f in range(300):
            t = f / 30
            if isinstance(op, list):
                prev = [k for k in op if k[0] <= t + 1e-3]; nxt = [k for k in op if k[0] > t + 1e-3]
                if not prev: v = float(op[0][1])
                elif not nxt: v = float(prev[-1][1])
                else:
                    (t0, a), (t1, b) = prev[-1], nxt[0]; v = float(a) + (float(b) - float(a)) * (t - t0) / (t1 - t0)
            else: v = float(op)
            if v > 50 and on is None: on = f
            if v <= 50 and on is not None: spans.append([round(on / 30, 3), round(f / 30, 3)]); on = None
        if on is not None: spans.append([round(on / 30, 3), 10])
        gm = g[0][2]["Text"]; base = pt(gm.get("Position", "0.5:0.9"))[1]; sc = float(g[0][2].get("Motion", {}).get("Scale", "100")) / 100
        i = int(re.search(r"Text(\d\d)", nm)[1])
        strips.append(dict(t=words(n, i), w=lw, h=lh, base=round(base, 3), m=bits, on=spans, q=frames))
    scenes.append(dict(n=n, strips=strips))
os.makedirs(OUT, exist_ok=True)
json.dump(scenes, open(os.path.join(OUT, "data.json"), "w"), separators=(",", ":"))

if "--video" in sys.argv:
    import numpy as np
    os.makedirs(os.path.join(OUT, "liquid"), exist_ok=True)
    def reader(path, w, h):
        vf = f"crop={CROP_W}:2160:{CROP_X}:0,scale={w}:{h}:flags=lanczos,format=rgb24"
        return subprocess.Popen(["ffmpeg", "-v", "error", "-i", path, "-vf", vf, "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    def frame(p, w, h, last):
        b = p.stdout.read(w * h * 3)
        return np.frombuffer(b, np.uint8).reshape(h, w, 3) if len(b) == w * h * 3 else last
    def chroma(c):
        c = c.astype(np.float32); y = c @ np.array([0.299, 0.587, 0.114], np.float32)
        return c[..., 2] - y, c[..., 0] - y
    def key(img, k):
        """colour and alpha from a solid-screen clip; k is the screen colour"""
        cb, cr = chroma(img); kb, kr = chroma(k[None, None])
        a = np.clip((np.hypot(cb - kb, cr - kr) - 24) / 56, 0, 1)
        f = img.astype(np.float32)
        edge = (a > 0.02) & (a < 0.98)
        f[edge] = np.clip((f[edge] - (1 - a[edge][:, None]) * k) / np.maximum(a[edge][:, None], 0.25), 0, 255)
        if k[1] > k[0]: f[..., 1] = np.minimum(f[..., 1], np.maximum(f[..., 0], f[..., 2]) + 12)
        f[a <= 0.02] = 0
        return f.astype(np.uint8), (a * 255).astype(np.uint8)
    for s in scenes:
        n = s["n"]; masks = [f"{A}/S0{n}_Mask.mp4"] if n == 1 else [f"{A}/S0{n}_Mask_{i}.mp4" for i in (1, 2, 3)]
        P = {"bl": (reader(f"{A}/S0{n}_Blocks.mp4", 720, 1280), 720, 1280), "lq": (reader(f"{A}/S0{n}_Liquid.mp4", 720, 1280), 720, 1280),
             "bg": (reader(f"{A}/S0{n}_BG.mp4", 360, 640), 360, 640)}
        for i, m in enumerate(masks): P[f"m{i}"] = (reader(m, 360, 640), 360, 640)
        enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "2880x1920", "-r", "30", "-i", "-",
            "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
            "-c:v", "libx264", "-preset", "medium", "-crf", "28", "-g", "15", "-movflags", "+faststart", f"{OUT}/liquid/s{n}.mp4"], stdin=subprocess.PIPE)
        last, keys = {}, {}
        atlas = np.zeros((1920, 2880, 3), np.uint8)
        for f in range(300):
            for k, (p, w, h) in P.items(): last[k] = frame(p, w, h, last.get(k))
            for j, k in enumerate(("bl", "lq")):
                img = last[k]
                if k not in keys:   # the screen colour: the commonest colour of the first frame's border
                    edge = np.concatenate([img[:, 0], img[:, -1], img[0], img[-1]])
                    u, c = np.unique(edge // 8, axis=0, return_counts=True); top = u[c.argmax()]
                    keys[k] = np.median(edge[(edge // 8 == top).all(1)], 0).astype(np.float32)
                    print(n, k, "key", keys[k])
                col, a = key(img, keys[k])
                atlas[:1280, j * 720:(j + 1) * 720] = col
                atlas[:1280, 1440 + j * 720:2160 + j * 720] = a[..., None]
            atlas[1280:, :360] = last["bg"]
            for i in range(len(masks)): atlas[1280:, 360 * (i + 1):360 * (i + 2)] = last[f"m{i}"]
            enc.stdin.write(atlas.tobytes())
        enc.stdin.close(); assert enc.wait() == 0
        for p, _, _ in P.values(): p.kill()
        print("scene", n, os.path.getsize(f"{OUT}/liquid/s{n}.mp4"))
