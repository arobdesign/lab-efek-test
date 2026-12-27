# Adds the "Retro stories" card to Video effects > Templates and its way into the Templates page. Safe to run again.
import sys,re,base64,gzip,pathlib
p=sys.argv[1]; s=open(p,encoding='utf-8',newline='').read()
def edit(old,new,mark):
    global s
    if mark in s: return
    assert s.count(old)==1,(old,s.count(old)); s=s.replace(old,new)
old='else if (d.mode === "objtrans") { window.__tplPick = 18; go("tpl"); }'
edit(old,old+'\n      else if (d.mode === "retro") { window.__tplPick = 19; go("tpl"); }','d.mode === "retro"')
m=re.search(r'window\.__FXGZ="([^"]+)"',s); h=gzip.decompress(base64.b64decode(m.group(1))).decode()
card='''<script>/* Video effects, Templates tab: a way into the Retro stories template on the Templates page */
(function(){function mount(){var p=document.getElementById("p-tpl");if(!p||parent===window||document.getElementById("saRetro"))return;
var b=document.createElement("button");b.type="button";b.id="saRetro";b.style.cssText="display:flex;flex-direction:column;gap:4px;width:100%;margin:0 0 14px;padding:12px 14px;text-align:start;border-radius:12px;border:1px solid rgba(255,226,195,.6);background:linear-gradient(135deg,#fe6102,#03997b);color:#fff;cursor:pointer;font:inherit";
function text(){var ar=document.documentElement.lang==="ar";b.innerHTML='<b style="color:#fff1d6">'+(ar?"قالب جديد: قصص ريترو":"New template: Retro stories")+'</b><span style="font-size:12px;opacity:.85">'+(ar?"يفتح في صفحة القوالب. ارفع مقطعك هناك.":"Opens on the Templates page. Upload your clip there.")+"</span>";}
b.onclick=function(){parent.postMessage({type:"fx-mode",mode:"retro"},"*")};text();p.insertBefore(b,p.firstChild);new MutationObserver(text).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();})();
</script>
'''
if 'saRetro' not in h:
    at=h.rindex('</body>'); h=h[:at]+card+h[at:]
    z=base64.b64encode(gzip.compress(h.encode(),9,mtime=0)).decode()
    s=s[:m.start(1)]+z+s[m.end(1):]
open(p,'w',encoding='utf-8',newline='').write(s); print('retro card ok')
