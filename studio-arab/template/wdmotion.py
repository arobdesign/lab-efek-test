# Adds wdmotion.js (editing shots, rounded layout, transitions, livelier character) to the Clip to Cartoon page
# inside studio.html. Safe to run again; every other byte of studio.html stays the same.
#   python3 wdmotion.py ../studio.html ../studio.html
import sys, re, base64, gzip, pathlib

src, dst = sys.argv[1], sys.argv[2]
here = pathlib.Path(__file__).parent
s = open(src, encoding='utf-8', newline='').read()
m = re.search(r'window\.__WDGZ="([A-Za-z0-9+/=]+)"', s)
page = gzip.decompress(base64.b64decode(m.group(1))).decode()
helpers = '/*mk<*/' + (here / 'wdmotion.js').read_text(encoding='utf-8') + (here / 'wdstory.js').read_text(encoding='utf-8') + (here / 'wdfx.js').read_text(encoding='utf-8') + (here / 'wdlook.js').read_text(encoding='utf-8') + '/*>mk*/'
assert '</script' not in helpers


def rep(old, new):
    global page
    assert page.count(old) == 1, '%d matches for %r' % (page.count(old), old[:60])
    page = page.replace(old, new)


if '/*mk<*/' in page:  # already patched: only refresh the helpers
    a, b = page.index('/*mk<*/'), page.index('/*>mk*/') + len('/*>mk*/')
    page = page[:a] + helpers + page[b:]
else:
    rep('var Ho=pe("#out")', helpers + 'var Ho=pe("#out")')
    # shot state is known before the pose is chosen
    rep('S=o.pose||"talk";', 'S=(mkV=mkShot(o,e),mkPose(o));')
    # framing: reset before the prop-fitting maths, apply once the camera is final
    rep('c.cam.aspect=t/n,c.cam.updateProjectionMatrix();', 'c.cam.clearViewOffset(),c.cam.aspect=t/n,c.cam.updateProjectionMatrix();')
    rep('D0={p:c.cam.position.clone()', 'mkFrame(c.cam,c,o,t,n);D0={p:c.cam.position.clone()')
    rep('l.lying||(c.man.rotation.order="YXZ"', 'l.lying||mkLife(o,e);l.lying||(c.man.rotation.order="YXZ"')
    # the rounded layout replaces captions for its shot; transitions go over the finished frame
    rep('I=Nn(o,r,v);ot.look==="kinetic"?', 'I=Nn(o,r,v);mkV.size==="card"?mkCard(a,t,n,o,r,mkV):ot.look==="kinetic"?')
    rep('(Vn(a,t,n,o,r,v),On(a,t,n,o,r,v))}}', '(Vn(a,t,n,o,r,v),On(a,t,n,o,r,v));mkCut(a,t,n,o,e,A)}}')
    # planner: a new angle about every 2.2 s for any length, and more keyword beats
    rep('g>3.4&&!lt(l.act)', 'g>3&&!lt(l.act)')
    rep('let b=Math.min(4,Math.round(g/2.5)),B=l.cam', 'let b=Math.max(2,Math.round(g/2.2)),B=l.cam')
    rep('Math.min(4,Math.round(a/1.8))', 'Math.min(9,Math.round(a/1.6))')
    # accent colour picker next to the caption settings
    rep('e.innerHTML=t("look"', 'e.innerHTML=t("acc",he("\\u0644\\u0648\\u0646 \\u0627\\u0644\\u062A\\u0635\\u0645\\u064A\\u0645","Design colour"),mkAcc.map(([c])=>[c,`<span style="display:inline-block;width:18px;height:18px;border-radius:50%;background:${c}"></span>`]))+t("look"')
    rep('v:2};try{', 'v:2,acc:"#d5203a"};try{')

if 'mkCues(e)' not in page.split('/*>mk*/')[1]:
    rep('e.filter(o=>o.t>=0&&o.t<Ue)', 'mkCues(e).filter(o=>o.t>=0&&o.t<Ue)')
    rep('vt.currentTime=Re,vt.play().catch(()=>{}),T0()', 'vt.currentTime=Re,vt.play().catch(()=>{}),mkPlay(Re),T0()')
    rep('cancelAnimationFrame(J0),vt.pause();', 'cancelAnimationFrame(J0),vt.pause(),mkHush();')

if 'mkTL();Yt(0)' not in page:
    rep('G0();Yt(0);window.WADH=', 'G0();mkTL();Yt(0);window.WADH=')

# no transition blur on a paused preview (export draws on its own canvas)
if 'mkStill();' not in page.split('/*>mk*/')[1]:
    rep('function Xo(e,t,n,a,o,c,l,r){', 'function Xo(e,t,n,a,o,c,l,r){if(e===oi&&!Ct)return;')
    rep('vt.pause(),mkHush();', 'vt.pause(),mkHush(),mkStill();')

# story beats: split by sentence, act the words out, cut away from the speaker
if 'mkStage(c,o,e,r,h);D0=' not in page:
    rep('D0={p:c.cam.position.clone()', 'mkStage(c,o,e,r,h);D0={p:c.cam.position.clone()')
    rep('c=ro(o&&o.segments)', 'c=ro(mkStory(o&&o.segments))')
    rep('skip:n=>lt(n.act)||', 'skip:n=>n.story||lt(n.act)||')
    # a full-screen text card would hide the acted picture
    rep('Pt(l)&&g>=2.4&&!l.quran', 'Pt(l)&&g>=2.4&&!l.quran&&!(l.story&&l.story.kind!=="man")')

# the Video Effects library (titles, hooks, captions, transitions), copied fresh from that page on every run
fxm = re.search(r'window\.__FXGZ\s*=\s*"([A-Za-z0-9+/=]+)"', s)
fxp = gzip.decompress(base64.b64decode(fxm.group(1))).decode()
def script_with(mark):
    x = fxp.rindex('<script', 0, fxp.index(mark) + 7)
    return fxp[x:fxp.index('</script>', x) + 9]


lib = '<!--mkfx<-->' + ''.join(map(script_with, ('looks, words, screens and transitions', '<script id="sa-hooks">', '<script id="sa-boldhooks">'))) + '<!--mkfx>-->'
assert '</head>' not in lib and len(lib) > 100000
if '<!--mkfx<-->' in page:
    x, y = page.index('<!--mkfx<-->'), page.index('<!--mkfx>-->') + len('<!--mkfx>-->')
    page = page[:x] + lib + page[y:]
else:
    x = page.rindex('<script', 0, page.index('/*mk<*/'))
    page = page[:x] + lib + page[x:]
if 'mkFx(a,t,n,o,e)' not in page:
    rep('mkCut(a,t,n,o,e,A)}}', 'mkCut(a,t,n,o,e,A);mkFx(a,t,n,o,e)}}')
    rep('mkV.size==="card"?mkCard(a,t,n,o,r,mkV):', 'mkFxWords(o)?0:mkV.size==="card"?mkCard(a,t,n,o,r,mkV):')
    rep('if(e===oi&&!Ct)return;', 'if(e===oi&&!Ct||mkNearCut())return;')
    rep('S=(mkV=mkShot(o,e),mkPose(o));', 'S=(mkNow=e,mkV=mkShot(o,e),mkPose(o));')
    rep('mkCues(e).filter(', 'mkFxCues(mkCues(e)).filter(')

b = base64.b64encode(gzip.compress(page.encode(), 9, mtime=0)).decode()
out = s[:m.start(1)] + b + s[m.end(1):]
# the upload column no longer holds the scenes
out = out.replace('t("المقطع والمشاهد", "Clip & Scenes")', 't("المقطع", "Clip")')
open(dst, 'w', encoding='utf-8', newline='').write(out)
print('ok', len(s), '->', len(s) - len(m.group(1)) + len(b))
