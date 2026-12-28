# Adds the "Paper & ink" card to Video effects > Templates and its way into the Templates page. Safe to run again.
import sys,re,base64,gzip
p=sys.argv[1]; s=open(p,encoding='utf-8',newline='').read()
old='else if (d.mode === "startup") { window.__tplPick = 29; go("tpl"); }'
if 'd.mode === "paper"' not in s:
    assert s.count(old)==1,(old,s.count(old)); s=s.replace(old,old+'\n      else if (d.mode === "paper") { window.__tplPick = 30; go("tpl"); }')
m=re.search(r'window\.__FXGZ="([^"]+)"',s); h=gzip.decompress(base64.b64decode(m.group(1))).decode()
card='''<script>/* Video effects, Templates tab: a way into the Paper & ink template on the Templates page */
(function(){function mount(){var p=document.getElementById("p-tpl");if(!p||parent===window||document.getElementById("saPaper"))return;
var b=document.createElement("button");b.type="button";b.id="saPaper";b.style.cssText="display:flex;flex-direction:column;gap:4px;width:100%;margin:0 0 14px;padding:12px 14px;text-align:start;border-radius:12px;border:1px solid #c3243d;background:#efe7d8;color:#161211;cursor:pointer;font:inherit";
function text(){var ar=document.documentElement.lang==="ar";b.innerHTML='<b style="color:#c3243d">'+(ar?"قالب جديد: ورق وحبر":"New template: Paper & ink")+'</b><span style="font-size:12px;opacity:.85">'+(ar?"ارفع مقطعك، وكلامك يصير مشاهد من ورق: كلمة كبيرة وصورة مقصوصة.":"Upload your clip and your words become paper scenes: a big keyword and a cut-out of you.")+"</span>";}
b.onclick=function(){parent.postMessage({type:"fx-mode",mode:"paper"},"*")};text();p.insertBefore(b,p.firstChild);new MutationObserver(text).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();})();
</script>
'''
if 'saPaper' not in h:
    at=h.rindex('</body>'); h=h[:at]+card+h[at:]
    z=base64.b64encode(gzip.compress(h.encode(),9,mtime=0)).decode()
    s=s[:m.start(1)]+z+s[m.end(1):]
open(p,'w',encoding='utf-8',newline='').write(s); print('paper and ink card ok')
