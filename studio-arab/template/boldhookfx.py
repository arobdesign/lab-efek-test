# Puts boldhooks.js (the 25 bold hook titles) into the video effects editor embedded in studio.html. Safe to run again.
import sys,re,base64,gzip,pathlib
p=sys.argv[1]; s=open(p,encoding='utf-8',newline='').read()
m=re.search(r'window\.__FXGZ="([^"]+)"',s); h=gzip.decompress(base64.b64decode(m.group(1))).decode()
js=(pathlib.Path(__file__).parent/'boldhooks.js').read_text(encoding='utf-8')
assert '</script' not in js
block='<script id="sa-boldhooks">\n'+js+'</script>\n'
if '<script id="sa-boldhooks">' in h: h=re.sub(r'<script id="sa-boldhooks">\n.*?</script>\n',lambda _:block,h,count=1,flags=re.S)
else:
    at=h.index('<style>:root{color-scheme:dark'); h=h[:at]+block+h[at:]
def sub(a,b):
    global h
    if b in h: return
    assert h.count(a)==1,(a,h.count(a)); h=h.replace(a,b)
# each clip hands its own settings to the effect (and the gallery card its preview settings)
sub('text:b.text||Sa(V[b.fx]),head:','text:b.text||Sa(V[b.fx]),opt:b.opt,head:')
sub('text:Sa(d)};','text:Sa(d),opt:d.thumbOpt};')
# switching the language back and forth: an untouched title follows, also when its default comes from text_<lang>
sub('(Pt[t]&&Pt[t][o.id])??o.text','(Pt[t]&&Pt[t][o.id])??o["text_"+t]??o.text')
# the settings in the clip's card
sub('${S("Efek ini tanpa tulisan.")}</div>`}\n</div>`','${S("Efek ini tanpa tulisan.")}</div>`}\n${window.__saOpts?window.__saOpts(t,a):""}</div>`')
sub('a.target.dataset.k&&!Kn&&(pa(),Kn=!0)','(a.target.dataset.k||a.target.dataset.o)&&!Kn&&(pa(),Kn=!0)')
sub('const e=a.target.closest(".ci");if(!e||!a.target.dataset.k)return;','const e=a.target.closest(".ci");if(e&&a.target.dataset.o){window.__saSet(U[+e.dataset.i],a.target),be();return}if(!e||!a.target.dataset.k)return;')
z=base64.b64encode(gzip.compress(h.encode(),9,mtime=0)).decode()
s=s[:m.start(1)]+z+s[m.end(1):]
open(p,'w',encoding='utf-8',newline='').write(s); print('bold hooks ok',len(h))
