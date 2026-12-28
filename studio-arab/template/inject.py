# Adds the Template tab to the "Talk to cartoon" page inside studio.html; every other byte stays the same.
import sys,re,base64,gzip,pathlib
src,dst=sys.argv[1],sys.argv[2]; here=pathlib.Path(__file__).parent
s=open(src,encoding='utf-8',newline='').read()
m=re.search(r'window\.__WDGZ="([A-Za-z0-9+/=]+)"',s); page=gzip.decompress(base64.b64decode(m.group(1))).decode()
page=re.sub(r'<script type="module" data-swtpl>.*?</script>','',page,flags=re.S)
logo='data:image/svg+xml;base64,'+base64.b64encode((here/'logo.svg').read_bytes()).decode()
js=(here/'tpl.js').read_text().replace('/* PAPERINK */',(here/'paperink.js').read_text()).replace('/* TPLSFX */',(here/'sfx.js').read_text()).replace('__LOGO__',logo); assert '</script' not in js
# tpl.js runs inside one function, where a second declaration of a name silently replaces the first (it broke the neon template once)
names=re.findall(r'^(?:function|const|let) (\w+)',js,re.M); dup={n for n in names if names.count(n)>1}; assert not dup, 'declared twice in tpl.js: %s'%dup
# wait for the 3D tab's module (it has top-level await) before touching its DOM
js='const go=()=>window.READY?'+'start():setTimeout(go,100);\nfunction start(){'+js+'}\ngo();'
# Paper & ink draws the studio's 3D objects on this page too
page=re.sub(r'<script data-swel>.*?</script>','',page,flags=re.S)
if 'window.SAEL = {' not in page: i=page.rindex('</body>'); page=page[:i]+'<script data-swel>'+(here/'elements.js').read_text()+'</script>'+page[i:]
# AI B-roll: its own script, drawn by the templates' draw() and by Talk to cartoon's frame function
page=re.sub(r'<script data-swbr>.*?</script>','',page,flags=re.S)
H='function Yt(e,t=Ho.width,n=Ho.height,a=oi){'
page=page.replace(H+'let r=Yt0(e,t,n,a);return window.SWBR?.draw(a,e),r}function Yt0(e,t,n,a){',H)
for old,new in (('mkFrame(c.cam,c,o,t,n);','mkFrame(c.cam,c,o,t,n);window.SWBR?.reframe(c.cam,e,t,n);'),
                ('a.globalCompositeOperation="source-over";let C=Be.indexOf(o)','a.globalCompositeOperation="source-over";window.SWBR?.under(a,e);let C=Be.indexOf(o)')):
    if new not in page: assert page.count(old)==1, 'cartoon frame function moved: '+old; page=page.replace(old,new)
br=(here/'broll.js').read_text(); assert '</script' not in br
i=page.rindex('</body>'); page=page[:i]+'<script data-swbr>'+br+'</script>'+page[i:]
i=page.rindex('</body>'); page=page[:i]+'<script type="module" data-swtpl>'+js+'</script>'+page[i:]
b=base64.b64encode(gzip.compress(page.encode(),9,mtime=0)).decode()
open(dst,'w',encoding='utf-8',newline='').write(s[:m.start(1)]+b+s[m.end(1):])
print(len(s),'->',len(s)+len(b)-len(m.group(1)))
