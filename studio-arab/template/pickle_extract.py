# Reads the four "Pickleball Sport" After Effects projects into the data of template 22 (PK_DATA in tpl.js). Needs py_aep.
# Unzip N.mogrt, then its project file to /tmp/pk/aep/N.aep (N = 1..4).  Usage: python3 -I pickle_extract.py data.json
import py_aep,json,re,math,sys
def rnd(v):
    if isinstance(v,float): return round(v,3)
    if isinstance(v,(list,tuple)): return [rnd(x) for x in v]
    return v
def expr(pr): return pr.expression if getattr(pr,'expression_enabled',False) else ''
def ease(k,n,dims):
    if int(k.out_interpolation_type)==6612: return None
    dt=n.time-k.time; o=k.out_temporal_ease; i=n.in_temporal_ease
    v0=k.value if isinstance(k.value,list) else [k.value]; v1=n.value if isinstance(n.value,list) else [n.value]
    if len(o)==1:
        dist=math.dist(v0[:dims],v1[:dims]) if len(v0)>1 else v1[0]-v0[0]; d=0
    else:
        d=max(range(min(dims,len(o))),key=lambda j:abs(v1[j]-v0[j])); dist=v1[d]-v0[d]
    if not isinstance(dist,(int,float)) or abs(dist)<1e-6: return 0
    x1=o[d].influence/100; x2=1-i[d].influence/100
    return rnd([x1,x1*o[d].speed*dt/dist,x2,1-(i[d].influence/100)*i[d].speed*dt/dist])
def shapev(s): return rnd([[list(x) for x in s.vertices],[list(x) for x in s.in_tangents],[list(x) for x in s.out_tangents],int(s.closed)])
def prop(pr,dims=2,sc=1):
    e=expr(pr)
    def v(x):
        if hasattr(x,'vertices'): return shapev(x)
        if isinstance(x,(list,tuple)): return rnd([y*sc for y in x[:dims]]) if dims>1 else rnd(x[0]*sc)
        return rnd(x*sc) if isinstance(x,float) else x
    if 'Change Color' in e: e=''
    w=re.fullmatch(r'\s*wiggle\(\s*([\d.]+)\s*,\s*([\d.]+)\s*\)\s*;?\s*',e)
    ks=pr.keyframes
    if ks:
        out=[]
        for j,k in enumerate(ks):
            item=[rnd(k.time),v(k.value)]
            if j+1<len(ks):
                if hasattr(k.value,'vertices'): item.append(0)
                else: item.append(ease(k,ks[j+1],dims))
                if item[2] is None: item[2]='h'
            out.append(item)
        r={'k':out}
        if 'loopOut("pingpong")' in e: r['x']='pp'
        elif 'loopOut' in e: r['x']='cy'
        elif w: r['x']=['w',float(w.group(1)),float(w.group(2))]
        return r
    val=v(pr.value)
    if w: return {'v':val,'x':['w',float(w.group(1)),float(w.group(2))]}
    m=re.fullmatch(r'\s*time\s*\*\s*([\d.]+)\s*;?\s*',e)
    if m: return {'x':['t',float(m.group(1))]}
    return val
def elastic(t):
    if t<0: return 0
    if t<0.2: return 100*t/0.2
    w=2*math.pi*2; return 100+500*(math.sin((t-0.2)*w)/math.exp(5*(t-0.2))/w)
def colname(pr):
    m=re.search(r'effect\("([^"]+)"\)\("Color"\)',expr(pr))
    if m: return m.group(1)
    v=pr.value; return '#%02x%02x%02x'%tuple(round(max(0,min(1,c))*255) for c in v[:3])
def get(g,name):
    try: return g.property(name)
    except KeyError: return None
def tr(l):
    g=l.property('ADBE Transform Group'); o={}
    for k,n,d,df in (('a','ADBE Anchor Point',2,None),('p','ADBE Position',2,None),('s','ADBE Scale',2,[100,100]),('r','ADBE Rotate Z',1,0),('o','ADBE Opacity',1,100),('sk','ADBE Skew',1,0)):
        pr=get(g,n)
        if pr is None: continue
        if k=='s' and 'decay' in expr(pr):
            st=l.in_point; o['s']={'k':[[rnd(st+i/30),rnd([elastic(i/30)]*2)]+([0] if i<48 else []) for i in range(49)]}; continue
        v=prop(pr,d)
        if v!=df and not (k=='a' and v==[0,0]): o[k]=v
    return o
def shapes(g):
    out=[]
    for c in g:
        m=c.match_name
        if m=='ADBE Vector Group':
            tg=c.property('ADBE Vector Transform Group'); t={}
            for k,n,d,df in (('a','ADBE Vector Anchor',2,[0,0]),('p','ADBE Vector Position',2,[0,0]),('s','ADBE Vector Scale',2,[100,100]),('r','ADBE Vector Rotation',1,0),('o','ADBE Vector Group Opacity',1,100)):
                pr=get(tg,n)
                if pr is None: continue
                v=prop(pr,d)
                if v!=df: t[k]=v
            out.append({'t':'g','i':shapes(c.property('ADBE Vectors Group')),'tr':t})
        elif m=='ADBE Vector Shape - Rect':
            out.append({'t':'r','s':prop(c.property('ADBE Vector Rect Size')),'p':prop(c.property('ADBE Vector Rect Position')),'rd':prop(c.property('ADBE Vector Rect Roundness'),1)})
        elif m=='ADBE Vector Shape - Ellipse':
            out.append({'t':'e','s':prop(c.property('ADBE Vector Ellipse Size')),'p':prop(c.property('ADBE Vector Ellipse Position'))})
        elif m=='ADBE Vector Shape - Group': out.append({'t':'p','d':prop(c.property('ADBE Vector Shape'))})
        elif m=='ADBE Vector Graphic - Fill':
            if c.enabled: out.append({'t':'f','c':colname(c.property('ADBE Vector Fill Color')),'o':prop(c.property('ADBE Vector Fill Opacity'),1)})
        elif m=='ADBE Vector Graphic - Stroke':
            if c.enabled: out.append({'t':'k','c':colname(c.property('ADBE Vector Stroke Color')),'o':prop(c.property('ADBE Vector Stroke Opacity'),1),'w':prop(c.property('ADBE Vector Stroke Width'),1)})
        elif m=='ADBE Vector Filter - Trim':
            out.append({'t':'trim','s':prop(c.property('ADBE Vector Trim Start'),1),'e':prop(c.property('ADBE Vector Trim End'),1),'o':prop(c.property('ADBE Vector Trim Offset'),1)})
        else: raise Exception(m)
    return out
def fxof(l,o):
    for e in (get(l,'ADBE Effect Parade') or []):
        m=e.match_name
        if not e.enabled: continue
        P=lambda i:get(e,'%s-%04d'%(m,i))
        if m=='ADBE Fill': o['fill']=colname(P(2))
        elif m=='ADBE Tile': o['tile']={'c':prop(P(1)),'w':rnd(P(4).value),'h':rnd(P(5).value),'mirror':int(P(6).value)}
        elif m=='CC Page Turn':
            pr=[x for x in e if x.match_name.endswith('-0002') or x.name=='Fold Position']
            ks=pr[0].keyframes; o['turn']=[rnd(ks[0].time),rnd(ks[-1].time)]
        elif m=='ADBE Turbulent Displace': o['rough']=4
        elif m=='ADBE Radial Wipe':
            o['wipe']={'v':prop(P(1),1),'c':rnd(P(3).value[:2])}
        elif m=='ADBE Grid': o['grid']=1
        elif m=='ADBE Drop Shadow': o['shadow']=1
def text(l):
    d=l.property('ADBE Text Properties').property('ADBE Text Document').value
    t={'s':d.text.replace('\r','\n').replace('\x03','\n'),'f':d.font.split('-')[0],'px':rnd(d.font_size),'tk':rnd(d.tracking),'ld':rnd(d.leading),'j':int(d.justification),'an':[]}
    if d.box_text: t['bx']=rnd(list(d.box_text_pos)+list(d.box_text_size))
    for a in l.property('ADBE Text Properties').property('ADBE Text Animators'):
        an={'sel':[]}
        for x in a.property('ADBE Text Animator Properties'):
            if not x.is_modified: continue
            m=x.match_name[10:]
            if m=='Opacity': an['op']=rnd(x.value)
            elif m=='Position 3D': an['p']=rnd(x.value[:2])
            elif m=='Scale 3D': an['sc']=rnd(x.value[:2])
            elif m=='Skew': an['skew']=rnd(x.value)
            else: raise Exception('anim '+m)
        for s in a.property('ADBE Text Selectors'):
            se={}
            def find(g,n):
                for c in g:
                    if c.match_name==n: return c
                    if not hasattr(c,'keyframes'):
                        r=find(c,n)
                        if r is not None: return r
            for k,n in (('s','ADBE Text Percent Start'),('e','ADBE Text Percent End'),('o','ADBE Text Percent Offset'),('by','ADBE Text Range Type2'),('shape','ADBE Text Range Shape'),('rnd','ADBE Text Randomize Order'),('seed','ADBE Text Random Seed')):
                pr=find(s,n)
                if pr is not None and (pr.is_modified or pr.keyframes): se[k]=prop(pr,1)
            an['sel'].append(se)
        t['an'].append(an)
    return t
def main(i):
    p=py_aep.parse('/tmp/pk/aep/%d.aep'%i).project
    comps={it.name:it for it in (p.items.values() if isinstance(p.items,dict) else p.items) if type(it).__name__=='CompItem'}
    root='Template %d'%i; out={}; col={}
    def walk(name):
        if name in out: return
        c=comps[name]; D={'w':c.width,'h':c.height,'l':[]}; out[name]=D
        ls=list(c.layers); ix={l.name:j for j,l in enumerate(ls)}
        for j,l in enumerate(ls):
            if l.name=='Change Color':
                for e in l.property('ADBE Effect Parade'):
                    v=[x for x in e if x.match_name=='ADBE Color Control-0001'][0].value
                    col[e.name]='#%02x%02x%02x'%tuple(round(x*255) for x in v[:3])
                continue
            o={'i':j,'n':l.name,'in':rnd(l.in_point),'out':rnd(l.out_point),'st':rnd(l.start_time),'tr':tr(l)}
            if l.parent is not None: o['par']=ix[l.parent.name]
            if int(l.track_matte_type)!=5012: o['matte']=ix[l.track_matte_layer.name]
            if not l.enabled: o['off']=1
            if int(l.blending_mode)!=5212: o['blend']={5216:'multiply',5222:'screen',5226:'overlay'}[int(l.blending_mode)]
            lt=type(l).__name__; fxof(l,o)
            masks=list(get(l,'ADBE Mask Parade') or [])
            if masks: o['mask']=[prop(m.property('ADBE Mask Shape')) for m in masks]
            if lt=='ShapeLayer': o['k']='s'; o['sh']=shapes(l.property('ADBE Root Vectors Group'))
            elif lt=='TextLayer': o['k']='t'; o['t']=text(l)
            else:
                s=l.source; sn=s.name
                if sn in comps:
                    if sn.startswith('image placeholder'): o['k']='ph'; o['w']=comps[sn].width; o['h']=comps[sn].height; o['slot']=sn.split()[-1]
                    else: o['k']='c'; o['c']=sn; walk(sn)
                elif sn.endswith(('.png','.jpg')): o['k']='i'; o['img']=sn.replace('..png','').replace('.png','').replace('.jpg','').replace(' ','-'); o['w']=s.width; o['h']=s.height
                else: o['k']='n'
            D['l'].append(o)
    walk(root)
    return {'root':root,'col':col,'c':out}
data=[main(i) for i in (1,2,3,4)]
json.dump(data,open(sys.argv[1],'w'),separators=(',',':'))
