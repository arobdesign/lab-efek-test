# Adds the "Liquid typography" card to Video effects > Templates and its way into the Templates page. Safe to run again.
import sys,re,base64,gzip
p=sys.argv[1]; s=open(p,encoding='utf-8',newline='').read()
old='else if (d.mode === "urban") { window.__tplPick = 23; go("tpl"); }'
if 'd.mode === "liquid"' not in s:
    assert s.count(old)==1,(old,s.count(old)); s=s.replace(old,old+'\n      else if (d.mode === "liquid") { window.__tplPick = 24; go("tpl"); }')
m=re.search(r'window\.__FXGZ="([^"]+)"',s); h=gzip.decompress(base64.b64decode(m.group(1))).decode()
card='''<script>/* Video effects, Templates tab: a way into the Liquid typography template on the Templates page */
(function(){function mount(){var p=document.getElementById("p-tpl");if(!p||parent===window||document.getElementById("saLiquid"))return;
var b=document.createElement("button");b.type="button";b.id="saLiquid";b.style.cssText="display:flex;flex-direction:column;gap:4px;width:100%;margin:0 0 14px;padding:12px 14px;text-align:start;border-radius:12px;border:1px solid rgba(255,170,240,.6);background:linear-gradient(135deg,#3b0a6b,#c515b0);color:#fff;cursor:pointer;font:inherit";
function text(){var ar=document.documentElement.lang==="ar";b.innerHTML='<b style="color:#ffd9f7">'+(ar?"قالب جديد: خط سائل (٤ مشاهد)":"New template: Liquid typography (4 scenes)")+'</b><span style="font-size:12px;opacity:.85">'+(ar?"يفتح في صفحة القوالب. ارفع مقطعك وعدّل الجمل هناك.":"Opens on the Templates page. Upload your clip and edit the lines there.")+"</span>";}
b.onclick=function(){parent.postMessage({type:"fx-mode",mode:"liquid"},"*")};text();p.insertBefore(b,p.firstChild);new MutationObserver(text).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();})();
</script>
'''
if 'saLiquid' not in h:
    at=h.rindex('</body>'); h=h[:at]+card+h[at:]
    z=base64.b64encode(gzip.compress(h.encode(),9,mtime=0)).decode()
    s=s[:m.start(1)]+z+s[m.end(1):]
open(p,'w',encoding='utf-8',newline='').write(s); print('liquid typography card ok')
