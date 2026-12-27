# Reads the 25 hooks of "Bold Hook Titles Pack.aep" into the data of boldhooks.js. Needs py_aep.
# Usage: python3 -I boldhook_extract.py "Bold Hook Titles Pack.aep" boldhooks.js
import py_aep,json,re,sys
items=py_aep.parse(sys.argv[1]).project.items
C={c.name:c for c in (items.values() if hasattr(items,'values') else items) if type(c).__name__=='CompItem'}
def r(v,n=3):
    if isinstance(v,float): x=round(v,n); return int(x) if x==int(x) else x
    if isinstance(v,(list,tuple)): return [r(x,n) for x in v]
    return v
def kids(g):
    try: return list(g)
    except TypeError: return []
def get(g,mn):
    for p in kids(g):
        if p.match_name==mn: return p
def expr(p): return p.expression if p is not None and getattr(p,'expression_enabled',False) else ''
def ctl(e):
    m=re.search(r'layer\("CONTROLS"\)\.effect\("([^"]+)"\)',e); return m.group(1) if m else None
def hexc(v): return '#%02x%02x%02x'%tuple(round(max(0,min(1,c))*255) for c in v[:3])
def simplify(pts,tol):
    if len(pts)<3: return pts
    a,b=pts[0],pts[-1]; worst=0; at=0
    for i in range(1,len(pts)-1):
        f=(pts[i][0]-a[0])/(b[0]-a[0])
        d=max(abs(x-(y+(z-y)*f)) for x,y,z in zip(pts[i][1:],a[1:],b[1:]))
        if d>worst: worst,at=d,i
    if worst<=tol: return [a,b]
    return simplify(pts[:at+1],tol)[:-1]+simplify(pts[at:],tol)
def track(p,dims=1,tol=.15):
    """a number, a list, or {k:[[t,v...]]} (sampled at the pack's time-warp W)"""
    def v(x): return list(x[:dims]) if dims>1 else [x[0] if isinstance(x,(list,tuple)) else x]
    if p.keyframes:
        pts=[[k.time]+v(k.value) for k in p.keyframes]
        return {'k':r(simplify(pts,tol))}
    out=r(v(p.value)); return out if dims>1 else out[0]
def transform(l):
    g=l.transform if hasattr(l,'transform') and False else get(l,'ADBE Transform Group'); o={}
    for key,mn,d,df,tol in (('a','ADBE Anchor Point',2,[0,0],.2),('p','ADBE Position',2,[0,0],.2),('s','ADBE Scale',2,[100,100],.2),('r','ADBE Rotate Z',1,0,.05),('o','ADBE Opacity',1,100,.4)):
        p=get(g,mn)
        if p is None: continue
        v=track(p,d,tol)
        if v!=df: o[key]=v
    return o
def effects(l):
    g=get(l,'ADBE Effect Parade'); out=[]
    for e in kids(g):
        m=e.match_name; P={p.match_name[-4:]:p for p in kids(e) if hasattr(p,'keyframes')}
        def val(i,d=None):
            p=P.get(i); return d if p is None else p.value
        if m=='ADBE Ramp': out.append(['grad'] if e.name=='Gradient' else ['sheen',r(val('0001')),r(val('0003')),round(1-val('0007',0),3)])
        elif m=='ADBE Tritone': out.append(['tri',ctl(expr(P['0001'])).rsplit(' ',1)[0]])
        elif m=='ADBE Fill': out.append(['fill',ctl(expr(P['0002']))])
        elif m=='ADBE Drop Shadow':
            col=ctl(expr(P['0001'])) if expr(P.get('0001')) else (hexc(val('0001')) if '0001' in P else '#000000')
            rgb=1 if 'RGB' in expr(P.get('0002')) else 0
            out.append(['ds',col,round(val('0002',127.5)/255,3),r(val('0003',180)),r(val('0004',0)),r(val('0005',0)),rgb])
        elif m=='ADBE Gaussian Blur 2': out.append(['blur'])
        elif m in ('ADBE Roughen Edges','ADBE Checkbox Control','ADBE Slider Control'): pass
        else: raise SystemExit('unknown effect '+m)
    return out
def shapes(l):
    out=[]
    for g in kids(get(l,'ADBE Root Vectors Group')):
        it={}
        for c in kids(get(g,'ADBE Vectors Group')):
            m=c.match_name; P={p.match_name:p for p in kids(c) if hasattr(p,'keyframes')}
            if m=='ADBE Vector Shape - Ellipse': it['e']=r(list(P['ADBE Vector Ellipse Position'].value[:2])+list(P['ADBE Vector Ellipse Size'].value[:2]),2)
            elif m=='ADBE Vector Shape - Group':
                s=P['ADBE Vector Shape'].value; it['path']=r([[list(x) for x in s.vertices],[list(x) for x in s.in_tangents],[list(x) for x in s.out_tangents],int(s.closed)],2)
            elif m=='ADBE Vector Graphic - Fill': it['fill']=ctl(expr(P['ADBE Vector Fill Color']))
            elif m=='ADBE Vector Graphic - Stroke':
                it['stroke']=ctl(expr(P['ADBE Vector Stroke Color'])); it['w']=r(P['ADBE Vector Stroke Width'].value)
                d=get(c,'ADBE Vector Stroke Dashes')
                dash=[r(p.value) for p in kids(d) if hasattr(p,'keyframes') and re.search(r'(Dash|Gap) ',p.match_name) and p.is_modified]
                if dash: it['dash']=dash
            elif m=='ADBE Vector Filter - Trim': it['trim']=1
            else: raise SystemExit('unknown shape '+m)
        out.append(it)
    return out
def layer_sliders(l):
    out={}
    for e in kids(get(l,'ADBE Effect Parade')):
        if e.match_name=='ADBE Slider Control' and e.name in ('Blur','Write','Trim','Shift','Count','RGB'):
            p=[p for p in kids(e) if p.match_name.endswith('0001')]
            if p: out[e.name]=track(p[0],1,{'Blur':.08,'Shift':.008,'Count':.004,'RGB':.15}.get(e.name,.4))
    return out
def textdoc(l): return get(get(l,'ADBE Text Properties'),'ADBE Text Document')
FONT={'Anton-Regular':'anton','Inter-Black':'inter','BodoniModa-BlackItalic':'bodoni','PermanentMarker-Regular':'marker','Caveat-Bold':'caveat'}
hooks=sorted(n for n in C if re.match(r'Hook \d\d - ',n) and not n.endswith('Texture'))
assert len(hooks)==25
DATA=[]; colors={}; bg=None
for name in hooks:
    comp=C[name]; L=list(comp.layers); names=[l.name for l in L]
    H={'name':name[10:],'layers':[]}
    ctrl=next(l for l in L if l.name=='CONTROLS'); cols={}
    for e in kids(get(ctrl,'ADBE Effect Parade')):
        if e.match_name=='ADBE Color Control': cols[e.name]=hexc([p for p in kids(e) if p.match_name.endswith('0001')][0].value)
    colors.update({k:v for k,v in cols.items() if colors.setdefault(k,v)==v})
    used=set()
    keep=[l for l in reversed(L) if l.name not in ('CONTROLS','ENGINE','Background','Hero Texture')]
    idx={l.name:i for i,l in enumerate(keep)}
    for l in keep:
        o={'n':l.name,'tr':transform(l)}
        if l.parent: o['up']=idx[l.parent.name]
        if type(l).__name__=='TextLayer':
            td=textdoc(l); t=td.value; o['t']={'text':t.text,'font':FONT[t.font],'size':r(t.font_size),'track':r(t.tracking or 0)}
            if expr(td): o['t']['count']=1
            sc=expr(get(get(l,'ADBE Transform Group'),'ADBE Scale')); m=re.search(r'Math\.min\(1,([\d.]+)/',sc); o['t']['max']=r(float(m.group(1)))
            an=get(get(l,'ADBE Text Properties'),'ADBE Text Animators')
            if kids(an): o['t']['write']=1
            o['fx']=effects(l); o['tr'].pop('s',None); o['tr'].pop('p',None)
        elif type(l).__name__=='ShapeLayer':
            o['sh']=shapes(l); o['fx']=effects(l)
        else:
            o['sl']=layer_sliders(l)
            if l.name=='CAMERA': o['tr']['p']=r(list(get(get(l,'ADBE Transform Group'),'ADBE Position').value[:2]),2)
        for f in o.get('fx',[]):
            if f[0]=='tri': used.update(f[1]+' '+x for x in ('Top','Middle','Bottom'))
            if f[0]=='fill' or (f[0]=='ds' and not f[1].startswith('#')): used.add(f[1])
        for s in o.get('sh',[]):
            used.update(s[k] for k in ('fill','stroke') if k in s)
        H['layers'].append(o)
    H['cols']={k:cols[k] for k in cols if k in used}
    tex=list(C[name+' Texture'].layers); pat=next(x for x in tex if x.name=='Pattern'); m=re.match(r'(Dot|Line) Tile (\d+)',pat.source.name)
    cov=next(x for x in tex if x.name=='Coverage'); ramp=get(get(cov,'ADBE Effect Parade'),'ADBE Ramp')
    cell=C['%s Cell %s'%(m[1],m[2])]; rot=get(get(pat,'ADBE Transform Group'),'ADBE Rotate Z')
    H['tex']=[m[1].lower(),cell.width,cell.height,r([p for p in kids(ramp) if p.match_name.endswith('0004')][0].value[0]),int(round(rot.value)) if rot is not None else 0]
    DATA.append(H)
    if bg is None: bg={'Background Center':cols['Background Center'],'Background Edge':cols['Background Edge']}
js=open(sys.argv[2],encoding='utf-8').read()
a,b='/*DATA*/','/*END*/'
js=js[:js.index(a)+len(a)]+json.dumps({'hooks':DATA,'bg':bg},separators=(',',':'),ensure_ascii=False)+js[js.index(b):]
open(sys.argv[2],'w',encoding='utf-8').write(js); print(len(DATA),'hooks')
