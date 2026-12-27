# Adds the "90s fashion sale" card to Video effects > Templates and its way into the Templates page. Safe to run again.
import sys,re,base64,gzip
p=sys.argv[1]; s=open(p,encoding='utf-8',newline='').read()
old='else if (d.mode === "pickle") { window.__tplPick = 21; go("tpl"); }'
if 'd.mode === "fashion90"' not in s:
    assert s.count(old)==1,(old,s.count(old)); s=s.replace(old,old+'\n      else if (d.mode === "fashion90") { window.__tplPick = 22; go("tpl"); }')
m=re.search(r'window\.__FXGZ="([^"]+)"',s); h=gzip.decompress(base64.b64decode(m.group(1))).decode()
card='''<script>/* Video effects, Templates tab: a way into the 90s fashion sale template on the Templates page */
(function(){function mount(){var p=document.getElementById("p-tpl");if(!p||parent===window||document.getElementById("saFash90"))return;
var b=document.createElement("button");b.type="button";b.id="saFash90";b.style.cssText="display:flex;flex-direction:column;gap:4px;width:100%;margin:0 0 14px;padding:12px 14px;text-align:start;border-radius:12px;border:1px solid rgba(253,235,67,.7);background:linear-gradient(135deg,#7d17da,#f117ad);color:#fff;cursor:pointer;font:inherit";
function text(){var ar=document.documentElement.lang==="ar";b.innerHTML='<b style="color:#fdeb43">'+(ar?"قالب جديد: تخفيضات أزياء التسعينات (٦ مشاهد)":"New template: 90s fashion sale (6 scenes)")+'</b><span style="font-size:12px;opacity:.85">'+(ar?"يفتح في صفحة القوالب. ارفع صورك أو مقطعك هناك.":"Opens on the Templates page. Upload your photos or clip there.")+"</span>";}
b.onclick=function(){parent.postMessage({type:"fx-mode",mode:"fashion90"},"*")};text();p.insertBefore(b,p.firstChild);new MutationObserver(text).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();})();
</script>
'''
if 'saFash90' not in h:
    at=h.rindex('</body>'); h=h[:at]+card+h[at:]
    z=base64.b64encode(gzip.compress(h.encode(),9,mtime=0)).decode()
    s=s[:m.start(1)]+z+s[m.end(1):]
open(p,'w',encoding='utf-8',newline='').write(s); print('90s fashion card ok')
