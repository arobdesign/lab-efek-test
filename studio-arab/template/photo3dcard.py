# Adds the "3D photo" card to Video effects > Templates and its way into the Templates page. Safe to run again.
import sys,re,base64,gzip
p=sys.argv[1]; s=open(p,encoding='utf-8',newline='').read()
old='else if (d.mode === "watch") { window.__tplPick = 25; go("tpl"); }'
if 'd.mode === "photo3d"' not in s:
    assert s.count(old)==1,(old,s.count(old)); s=s.replace(old,old+'\n      else if (d.mode === "photo3d") { window.__tplPick = 26; go("tpl"); }')
m=re.search(r'window\.__FXGZ="([^"]+)"',s); h=gzip.decompress(base64.b64decode(m.group(1))).decode()
card='''<script>/* Video effects, Templates tab: a way into the 3D photo template on the Templates page */
(function(){function mount(){var p=document.getElementById("p-tpl");if(!p||parent===window||document.getElementById("saPhoto3d"))return;
var b=document.createElement("button");b.type="button";b.id="saPhoto3d";b.style.cssText="display:flex;flex-direction:column;gap:4px;width:100%;margin:0 0 14px;padding:12px 14px;text-align:start;border-radius:12px;border:1px solid rgba(255,200,130,.6);background:linear-gradient(135deg,#3a1a08,#a8541c);color:#fff;cursor:pointer;font:inherit";
function text(){var ar=document.documentElement.lang==="ar";b.innerHTML='<b style="color:#ffe2b0">'+(ar?"قالب جديد: صورة ثلاثية الأبعاد":"New template: 3D photo")+'</b><span style="font-size:12px;opacity:.85">'+(ar?"صورك تتحرك بكاميرا ثلاثية الأبعاد. ارفعها في صفحة القوالب.":"Your photos come alive with a 3D camera. Upload them on the Templates page.")+"</span>";}
b.onclick=function(){parent.postMessage({type:"fx-mode",mode:"photo3d"},"*")};text();p.insertBefore(b,p.firstChild);new MutationObserver(text).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();})();
</script>
'''
if 'saPhoto3d' not in h:
    at=h.rindex('</body>'); h=h[:at]+card+h[at:]
    z=base64.b64encode(gzip.compress(h.encode(),9,mtime=0)).decode()
    s=s[:m.start(1)]+z+s[m.end(1):]
open(p,'w',encoding='utf-8',newline='').write(s); print('3d photo card ok')
