# Adds the "Watch hologram" card to Video effects > Templates and its way into the Templates page. Safe to run again.
import sys,re,base64,gzip
p=sys.argv[1]; s=open(p,encoding='utf-8',newline='').read()
old='else if (d.mode === "liquid") { window.__tplPick = 24; go("tpl"); }'
if 'd.mode === "watch"' not in s:
    assert s.count(old)==1,(old,s.count(old)); s=s.replace(old,old+'\n      else if (d.mode === "watch") { window.__tplPick = 25; go("tpl"); }')
m=re.search(r'window\.__FXGZ="([^"]+)"',s); h=gzip.decompress(base64.b64decode(m.group(1))).decode()
card='''<script>/* Video effects, Templates tab: a way into the Watch hologram template on the Templates page */
(function(){function mount(){var p=document.getElementById("p-tpl");if(!p||parent===window||document.getElementById("saWatch"))return;
var b=document.createElement("button");b.type="button";b.id="saWatch";b.style.cssText="display:flex;flex-direction:column;gap:4px;width:100%;margin:0 0 14px;padding:12px 14px;text-align:start;border-radius:12px;border:1px solid rgba(160,220,255,.6);background:linear-gradient(135deg,#06283f,#1766a6);color:#fff;cursor:pointer;font:inherit";
function text(){var ar=document.documentElement.lang==="ar";b.innerHTML='<b style="color:#cfeaff">'+(ar?"قالب جديد: هولوغرام الساعة":"New template: Watch hologram")+'</b><span style="font-size:12px;opacity:.85">'+(ar?"يفتح في صفحة القوالب. لقطة الساعة جاهزة، وأضف صور المعرض هناك.":"Opens on the Templates page. The watch shot is built in; add your gallery pictures there.")+"</span>";}
b.onclick=function(){parent.postMessage({type:"fx-mode",mode:"watch"},"*")};text();p.insertBefore(b,p.firstChild);new MutationObserver(text).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();})();
</script>
'''
if 'saWatch' not in h:
    at=h.rindex('</body>'); h=h[:at]+card+h[at:]
    z=base64.b64encode(gzip.compress(h.encode(),9,mtime=0)).decode()
    s=s[:m.start(1)]+z+s[m.end(1):]
open(p,'w',encoding='utf-8',newline='').write(s); print('watch hologram card ok')
