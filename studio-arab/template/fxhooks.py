# Puts hooks.js into the video effects editor embedded in studio.html (window.__FXGZ). Safe to run again.
import sys,re,base64,gzip,pathlib
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
m=re.search(r'window\.__FXGZ="([^"]+)"',s); h=gzip.decompress(base64.b64decode(m.group(1))).decode()
js=(pathlib.Path(__file__).parent/'hooks.js').read_text(encoding='utf-8')
assert '</script' not in js
block='<script id="sa-hooks">\n'+js+'</script>\n'
if '<script id="sa-hooks">' in h: h=re.sub(r'<script id="sa-hooks">\n.*?</script>\n',lambda _:block,h,count=1,flags=re.S)
else:
    at=h.index('<style>:root{color-scheme:dark'); h=h[:at]+block+h[at:]
def sub(a,b):
    global h
    if b in h: return
    assert h.count(a)==1,a; h=h.replace(a,b)
# the captions of the clip, for effects that follow the speech
sub('window.__saProj={has:','window.__saSpeech=Object.assign(e=>{const t=O.segs.find(v=>e>=v.s&&e<v.e);return t?{s:t.s,e:t.e,text:zn(t)||(t.t&&t.t.asli)||""}:null},{any:()=>O.segs.length>0}),window.__saProj={has:')
# the small captions step aside while a hook is showing the same words
sub('_i=function(a,e){if(!O.on||!O.segs.length)return;','_i=function(a,e){if(!O.on||!O.segs.length)return;if(Math.abs((window.__saHookAt??-9)-e)<.09)return;')
z=base64.b64encode(gzip.compress(h.encode(),9,mtime=0)).decode()
s=s[:m.start(1)]+z+s[m.end(1):]
open(p,'w',encoding='utf-8').write(s); print('fx hooks ok',len(h))
