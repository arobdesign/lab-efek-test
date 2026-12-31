#!/usr/bin/env python3
"""Put the Motion slides into ../studio.html as one self-contained block (no extra files at run time).
studio.html is served to buyers inside an iframe srcdoc, so relative file links would not resolve.
Run again after editing any file in this folder: python3 pack.py"""
import base64, gzip, json, pathlib, re
here = pathlib.Path(__file__).parent
target = here.parent / "studio.html"
read = lambda n: (here / n).read_text(encoding="utf-8")

page = read("motion-studio.html")
font = base64.b64encode((here / "fonts/Alexandria.ttf").read_bytes()).decode()
assert page.count("url('fonts/Alexandria.ttf')") == 1
page = page.replace("url('fonts/Alexandria.ttf')", "url(data:font/ttf;base64,%s)" % font)

def inline(m):
    code = read(m.group(1))
    assert "</script" not in code.lower(), m.group(1)
    return "<script>\n" + code + "\n</script>"

page, n = re.subn(r'<script src="([^"]+)"></script>', inline, page)
assert n >= 10, n
payload = base64.b64encode(gzip.compress(page.encode(), 9, mtime=0)).decode()
bridge = json.dumps(read("bridge.js"), ensure_ascii=False).replace("</", "<\\/")

# Arabic names of the slide objects, taken from studio.js
studio = read("studio.js")
table = studio[studio.index("const names={") + len("const names="):]
table = table[1:table.index(",'fallback'")]
names = dict(re.findall(r"'([a-z-]+)':'([^']+)'", table))
assert len(names) > 20, len(names)

# Hooks added to the cartoon page at run time (the packed __WDGZ itself is left as it is).
# Each anchor must occur exactly once, otherwise the cartoon runs without slides.
patch = """window.__motionPatch=page=>{
const edits=[["function Yt(...a){","function Yt(...a){if(window.__slide&&window.__slide(Be,a[0],a[3]??oi))return;"],
["async function Z0(e){","async function Z0(e){await window.__slideReady?.();"],
["await mi(hi(),ui(),wi)","await mi(hi(),ui()+(window.__slideHint||''),(window.__slideSchema?.(wi),wi))"]];
if(edits.some(([a])=>page.split(a).length!==2)){console.warn("motion slides: page changed, not added");return page}
return edits.reduce((p,[a,b])=>p.replace(a,()=>b),page)};"""

html = target.read_text(encoding="utf-8")
html = re.sub(r"<script>window\.__MOTIONGZ=.*?</script>\n", "", html, flags=re.S)
html = re.sub(r"\n[ \t]*/\* motion:start \*/.*?/\* motion:end \*/", "", html, flags=re.S)
html = html.replace("f.srcdoc = window.__motionPatch(await talkTemplateHTML(g));", "f.srcdoc = await talkTemplateHTML(g);")

def once(anchor, new):
    global html
    assert html.count(anchor) == 1, (anchor, html.count(anchor))
    html = html.replace(anchor, new)

once('<script>window.__WDGZ="', '<script>window.__MOTIONGZ="%s";\n%s</script>\n<script>window.__WDGZ="' % (payload, patch))
once("f.srcdoc = await talkTemplateHTML(g);", "f.srcdoc = window.__motionPatch(await talkTemplateHTML(g));")
once("        setupTalkHeader(f.contentDocument);",
     "        setupTalkHeader(f.contentDocument);\n"
     "        /* motion:start */\n"
     "        f.contentWindow.__motionHTML = () => unGz(window.__MOTIONGZ);\n"
     "        f.contentWindow.__slideNames = %s;\n"
     '        const motionScript = f.contentDocument.createElement("script");\n'
     "        motionScript.textContent = %s;\n"
     "        f.contentDocument.head.append(motionScript);\n"
     "        /* motion:end */" % (json.dumps(names, ensure_ascii=False), bridge.replace("\n", "")))
target.write_text(html, encoding="utf-8")
print("motion packed:", len(payload) // 1024, "KB")
