# Adds the "Bento" card to Video effects > Templates and its way into the Templates page. Safe to run again.
import sys,re,base64,gzip
p=sys.argv[1]; s=open(p,encoding='utf-8',newline='').read()
old='else if (d.mode === "retro") { window.__tplPick = 19; go("tpl"); }'
if 'd.mode === "bento"' not in s:
    assert s.count(old)==1,(old,s.count(old)); s=s.replace(old,old+'\n      else if (d.mode === "bento") { window.__tplPick = 20; go("tpl"); }')
m=re.search(r'window\.__FXGZ="([^"]+)"',s); h=gzip.decompress(base64.b64decode(m.group(1))).decode()
card='''<script>/* Video effects, Templates tab: a way into the Bento template on the Templates page */
(function(){function mount(){var p=document.getElementById("p-tpl");if(!p||parent===window||document.getElementById("saBento"))return;
var b=document.createElement("button");b.type="button";b.id="saBento";b.style.cssText="display:flex;flex-direction:column;gap:4px;width:100%;margin:0 0 14px;padding:12px 14px;text-align:start;border-radius:12px;border:1px solid rgba(236,232,225,.6);background:linear-gradient(135deg,#2d5bff,#ff3d8b);color:#fff;cursor:pointer;font:inherit";
function text(){var ar=document.documentElement.lang==="ar";b.innerHTML='<b style="color:#fff">'+(ar?"قالب جديد: بنتو (٢٠ تصميماً)":"New template: Bento (20 designs)")+'</b><span style="font-size:12px;opacity:.85">'+(ar?"يفتح في صفحة القوالب. ارفع صورك أو مقطعك هناك.":"Opens on the Templates page. Upload your photos or clip there.")+"</span>";}
b.onclick=function(){parent.postMessage({type:"fx-mode",mode:"bento"},"*")};text();p.insertBefore(b,p.firstChild);new MutationObserver(text).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();})();
</script>
'''
if 'saBento' not in h:
    at=h.rindex('</body>'); h=h[:at]+card+h[at:]
    z=base64.b64encode(gzip.compress(h.encode(),9,mtime=0)).decode()
    s=s[:m.start(1)]+z+s[m.end(1):]
open(p,'w',encoding='utf-8',newline='').write(s); print('bento card ok')
