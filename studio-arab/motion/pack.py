#!/usr/bin/env python3
"""Put the Motion style into ../studio.html as one self-contained block (no extra files at run time).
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

html = target.read_text(encoding="utf-8")
html = re.sub(r"<script>window\.__MOTIONGZ=.*?</script>\n", "", html)
html = re.sub(r"\n[ \t]*/\* motion:start \*/.*?/\* motion:end \*/", "", html, flags=re.S)

def once(anchor, new):
    global html
    assert html.count(anchor) == 1, (anchor, html.count(anchor))
    html = html.replace(anchor, new)

once('<script>window.__WDGZ="', '<script>window.__MOTIONGZ="%s";</script>\n<script>window.__WDGZ="' % payload)
once("        setupTalkHeader(f.contentDocument);",
     "        setupTalkHeader(f.contentDocument);\n"
     "        /* motion:start */\n"
     "        f.contentWindow.__motionHTML = () => unGz(window.__MOTIONGZ);\n"
     '        const motionScript = f.contentDocument.createElement("script");\n'
     "        motionScript.textContent = " + bridge.replace("\n", "") + ";\n"
     "        f.contentDocument.head.append(motionScript);\n"
     "        /* motion:end */")
target.write_text(html, encoding="utf-8")
print("motion packed:", len(payload) // 1024, "KB")
