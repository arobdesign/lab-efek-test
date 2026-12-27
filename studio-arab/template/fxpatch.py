# Refreshes the Kamera Hidup script inside the Video effects editor packed in studio.html (first install: see git history).
# usage: python3 fxpatch.py studio.html out.html
import sys,re,base64,gzip,pathlib
src,dst=sys.argv[1],sys.argv[2]; js=(pathlib.Path(__file__).parent/'fxkamera.js').read_text(); assert '</script' not in js
s=open(src,encoding='utf-8',newline='').read()
m=re.search(r'window\.__FXGZ="([A-Za-z0-9+/=]+)"',s); page=gzip.decompress(base64.b64decode(m.group(1))).decode()
found=[x for x in re.finditer(r'(<script[^>]*>)((?:(?!</script>).)*)</script>',page,re.S) if 'window.__saTplX = [TPL]' in x.group(2)]
assert len(found)==1, len(found); x=found[0]
page=page[:x.start(2)]+'\n'+js+'\n'+page[x.end(2):]
b=base64.b64encode(gzip.compress(page.encode(),9,mtime=0)).decode()
open(dst,'w',encoding='utf-8',newline='').write(s[:m.start(1)]+b+s[m.end(1):])
