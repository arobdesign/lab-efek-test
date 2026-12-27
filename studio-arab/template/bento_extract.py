import py_aep,glob,re,json,sys,collections
def rnd(v):
    if isinstance(v,float): return round(v,3)
    if isinstance(v,(list,tuple)): return [rnd(x) for x in v]
    return v
def expr(pr):
    return pr.expression if getattr(pr,'expression_enabled',False) else ''
def keys(pr,dims):
    ks=pr.keyframes; out=[]
    spatial = pr.match_name in ('ADBE Position','ADBE Anchor Point','ADBE Vector Rect Position')
    for i,k in enumerate(ks):
        v=k.value[:dims] if isinstance(k.value,(list,tuple)) else k.value
        e=[rnd(k.time),rnd(v)]
        if i+1<len(ks):
            n=ks[i+1]; dt=n.time-k.time; o=k.out_temporal_ease; inn=n.in_temporal_ease
            v0=k.value if isinstance(k.value,list) else [k.value]; v1=n.value if isinstance(n.value,list) else [n.value]
            assert all(abs(x)<1e-6 for t in ((k.out_spatial_tangent or []),(n.in_spatial_tangent or [])) for x in t)
            ez=[]
            for d in range(dims if isinstance(k.value,list) else 1):
                if len(o)==1:
                    dist=sum((a-b)**2 for a,b in zip(v0,v1))**.5 if len(v0)>1 else v1[0]-v0[0]; eo,ei=o[0],inn[0]
                else: dist=v1[d]-v0[d]; eo,ei=o[d],inn[d]
                x1=eo.influence/100; x2=1-ei.influence/100
                if abs(dist)<1e-6: ez.append([0,0,1,1]); continue
                ez.append(rnd([x1, x1*eo.speed*dt/dist, x2, 1-(ei.influence/100)*ei.speed*dt/dist]))
            if str(k.out_interpolation_type).endswith('6612') or int(k.out_interpolation_type)==6612: ez=None
            e.append(ez if ez is None or len(set(map(tuple,ez)))>1 else [ez[0]])
        out.append(e)
    return out
def prop(pr,dims=2):
    e=expr(pr)
    if pr.keyframes:
        r={'k':keys(pr,dims)}
        if 'valueAtTime(Math.min' in e:
            r['x']=['min',float(re.search(r'Math.min\(u,([\d.]+)\)',e).group(1))]
        else: assert e=='' or 'valueAtTime(t)' in e,e
        return r
    v=pr.value
    if isinstance(v,(list,tuple)): v=v[:dims]
    m=re.fullmatch(r'\s*time\*([\d.-]+)\s*',e)
    if m: return {'spin':float(m.group(1))}
    m=re.fullmatch(r'\s*value-\[time\*([\d.]+),time\*([\d.]+)\];?\s*',e)
    if m: return {'v':rnd(v),'drift':[-float(m.group(1)),-float(m.group(2))]}
    return rnd(v)
def ctl(pr):
    m=re.search(r'effect\("([^"]+)"\)\(1\)\s*;?\s*$',expr(pr))
    if m: return m.group(1)
    v=pr.value; return '#%02x%02x%02x'%tuple(round(max(0,min(1,c))*255) for c in v[:3])
def shapes(g):
    out=[]
    for c in g:
        m=c.match_name
        if m=='ADBE Vector Group':
            sub=shapes(c.property('ADBE Vectors Group'))
            tg=c.property('ADBE Vector Transform Group')
            mod=[x.match_name for x in tg if x.is_modified]
            assert not mod,mod
            out.append({'t':'g','i':sub})
        elif m=='ADBE Vector Shape - Rect':
            P=lambda n,d=2:c.property('ADBE Vector Rect '+n)
            r={'t':'r'}
            ex=expr(P('Size'))
            mm=re.search(r'layer\("(Box \d+)"\)',ex)
            if mm: r['ref']=mm.group(1)
            else: r['s']=prop(P('Size')); r['p']=prop(P('Position'))
            r['rd']=prop(P('Roundness'),1); out.append(r)
        elif m=='ADBE Vector Shape - Ellipse':
            out.append({'t':'e','s':prop(c.property('ADBE Vector Ellipse Size')),'p':prop(c.property('ADBE Vector Ellipse Position'))})
        elif m=='ADBE Vector Shape - Group':
            s=c.property('ADBE Vector Shape').value
            out.append({'t':'p','d':rnd([[list(x) for x in s.vertices],[list(x) for x in s.in_tangents],[list(x) for x in s.out_tangents],int(s.closed)])})
        elif m=='ADBE Vector Graphic - Fill':
            o=c.property('ADBE Vector Fill Opacity'); out.append({'t':'f','c':ctl(c.property('ADBE Vector Fill Color')),'o':prop(o,1)})
        elif m=='ADBE Vector Graphic - Stroke':
            out.append({'t':'k','c':ctl(c.property('ADBE Vector Stroke Color')),'o':prop(c.property('ADBE Vector Stroke Opacity'),1),'w':prop(c.property('ADBE Vector Stroke Width'),1),'cap':int(c.property('ADBE Vector Stroke Line Cap').value),'join':int(c.property('ADBE Vector Stroke Line Join').value)})
        elif m=='ADBE Vector Graphic - G-Fill':
            out.append({'t':'gf','a':rnd(c.property('ADBE Vector Grad Start Pt').value[:2]),'b':rnd(c.property('ADBE Vector Grad End Pt').value[:2]),'o':prop(c.property('ADBE Vector Fill Opacity'),1),'raw':str(getattr(c.property('ADBE Vector Grad Colors'),'value',None))[:600]})
        elif m=='ADBE Vector Filter - Trim':
            out.append({'t':'trim','s':prop(c.property('ADBE Vector Trim Start'),1),'e':prop(c.property('ADBE Vector Trim End'),1),'o':prop(c.property('ADBE Vector Trim Offset'),1)})
        elif m=='ADBE Vector Filter - Repeater':
            tr=c.property('ADBE Vector Repeater Transform')
            assert [x.match_name for x in tr if x.is_modified]==['ADBE Vector Repeater Position']
            out.append({'t':'rep','n':prop(c.property('ADBE Vector Repeater Copies'),1),'p':prop(tr.property('ADBE Vector Repeater Position'))})
        else: raise Exception(m)
    return out
def sel_expr(e):
    tail=e[e.index('var v='):] if 'var v=' in e else e
    m=re.search(r'var v=100\*qi\(cl\(\(t-([\d.]+)\)/([\d.]+)\)\)',tail)
    if m: return {'m':'out','at':float(m.group(1)),'d':float(m.group(2))}
    m=re.search(r'var v=100\*\(1-(eo|qo)\(cl\(\(t-([\d.]+)\)/([\d.]+)\)\)\)',tail)
    if m: return {'m':'in','f':m.group(1),'at':float(m.group(2)),'d':float(m.group(3))}
    m=re.search(r'var v=100\*\(1-(eo|qo)\(cl\(\(t-\(([\d.]+)\+\(textIndex-1\)\*([\d.]+)\)\)/([\d.]+)\)\)\)',tail)
    if m: return {'m':'in','f':m.group(1),'at':float(m.group(2)),'gap':float(m.group(3)),'d':float(m.group(4))}
    raise Exception('sel '+tail)
def text(l):
    pr=l.property('ADBE Text Properties').property('ADBE Text Document'); d=pr.value
    t={'s':d.text.replace('\r','\n'),'w':{'Inter-Black':900,'Inter-ExtraBold':800,'Inter-Regular':400,'Inter-Bold':700,'Inter-SemiBold':600,'Inter-Medium':500}[d.font],'px':rnd(d.font_size),'tk':rnd(d.tracking),'ld':rnd(d.leading)}
    if int(d.justification)!=7413: t['j']=int(d.justification)
    if d.apply_stroke: t['st']=rnd(d.stroke_width)
    if not d.apply_fill: t['nofill']=1
    e=expr(pr)
    if e:
        m=re.search(r'qo\(cl\(\(t-([\d.]+)\)/([\d.]+)\)\)',e[e.index('var s='):]); t['count']=[float(m.group(1)),float(m.group(2))]
    if len(list(l.property('ADBE Mask Parade'))): t['path']=1
    an=[]
    for a in l.property('ADBE Text Properties').property('ADBE Text Animators') if False else l.property('ADBE Text Properties').property('ADBE Text Animators'):
        o={}
        for x in a.property('ADBE Text Animator Properties'):
            ex=expr(x)
            if not (x.is_modified or ex): continue
            m=x.match_name[10:]
            if m=='Fill Color': o['fc']=ctl(x)
            elif m=='Stroke Color': o['sc']=ctl(x)
            elif m=='Opacity': o['o']=rnd(x.value)
            elif m=='Blur': o['blur']=rnd(x.value[0])
            elif m=='Position 3D':
                if ex:
                    mm=re.search(r'\[\(1-eo\(cl\(\(t-([\d.]+)\)/([\d.]+)\)\)\)\*([\d.-]+)-time\*([\d.]+),0,0\]',ex); assert mm,ex
                    o['tick']=[float(g) for g in mm.groups()]
                else: o['p']=rnd(x.value[:2])
            else: raise Exception(m)
        sels=list(a.property('ADBE Text Selectors'))
        for s in sels:
            if s.match_name=='ADBE Text Expressible Selector':
                am=s.property('ADBE Text Expressible Amount'); o['sel']=sel_expr(expr(am))
                b=s.property('ADBE Text Range Type2'); o['sel']['by']=int(b.value) if b is not None else 1
            else:
                def find(g,n):
                    for c in g:
                        if c.match_name==n: return c
                        if not hasattr(c,'keyframes'):
                            r=find(c,n)
                            if r is not None: return r
                st=find(s,'ADBE Text Index Start'); en=find(s,'ADBE Text Index End')
                o['range']=[int(st.value) if st is not None and st.is_modified else 0, int(en.value)]
        an.append(o)
    t['an']=an
    return t
def tr(l):
    g=l.property('ADBE Transform Group'); o={}
    for k,n,d,df in (('a','ADBE Anchor Point',2,None),('p','ADBE Position',2,None),('s','ADBE Scale',2,[100,100]),('r','ADBE Rotate Z',1,0),('o','ADBE Opacity',1,100)):
        pr=g.property(n)
        if pr is not None and 'thisLayer.width' in expr(pr): continue
        if pr is None: continue
        v=prop(pr,d)
        if k=='a' and v==[0,0]: continue
        if v!=df: o[k]=v
    return o
out=[]
for f in sorted(glob.glob(sys.argv[1]+'/*/mogrt_work.aep')):
    p=py_aep.parse(f).project
    c=[it for it in (p.items.values() if isinstance(p.items,dict) else p.items) if type(it).__name__=='CompItem'][0]
    ls=list(c.layers); idx={l.name:i for i,l in enumerate(ls)}; assert len(idx)==len(ls),f
    D={'name':None,'col':{},'l':[]}
    for e in ls[0].property('ADBE Effect Parade'):
        if e.match_name=='ADBE Color Control':
            v=[x for x in e if x.match_name=='ADBE Color Control-0001'][0].value
            D['col'][e.name]='#%02x%02x%02x'%tuple(round(x*255) for x in v[:3])
    for i,l in enumerate(ls):
        if l.name=='CONTROLS': D['l'].append({'k':'n','off':1,'tr':{}}); continue
        o={'n':l.name,'tr':tr(l)}
        assert l.start_time==0 and l.in_point==0,(f,l.name,l.in_point)
        if l.parent is not None: o['par']=idx[l.parent.name]
        if int(l.track_matte_type)!=5012: o['matte']=idx[l.track_matte_layer.name]; assert int(l.track_matte_type)==5013
        if not l.enabled: o['off']=1
        if int(l.blending_mode)!=5212: o['blend']=int(l.blending_mode)
        lt=type(l).__name__
        fx=list(l.property('ADBE Effect Parade'))
        if lt=='ShapeLayer': o['k']='s'; o['sh']=shapes(l.property('ADBE Root Vectors Group'))
        elif lt=='TextLayer':
            o['k']='t'; o['t']=text(l)
            if o['t'].get('path'):
                m=list(l.property('ADBE Mask Parade'))[0].property('ADBE Mask Shape'); e=expr(m)
                mm=re.search(r'a=([\d.]+)/s,b=([\d.]+)/s',e); o['t']['ring']=[float(mm.group(1)),float(mm.group(2))] if mm else None
                if not mm: o['t']['ringraw']=rnd([[list(x) for x in m.value.vertices]])
        elif l.source.name=='Placeholder.png':
            o['k']='p'
            if len(list(l.property('ADBE Mask Parade'))): o['round']=1  # the avatars wear a circle mask
            mm=re.search(r'max\(([\d.]+)/thisLayer.width,([\d.]+)/',expr(l.property('ADBE Transform Group').property('ADBE Scale'))); o['box']=[float(mm.group(1)),float(mm.group(2))]
            o['tr'].pop('s',None); o['tr'].pop('a',None); o['photo']=l.name
        else: o['k']='n'
        assert not (fx and lt!='AVLayer')
        D['l'].append(o)
    out.append(D)
for i,D in enumerate(out):
    d=json.load(open('%s/../%03d/definition.json'%(sys.argv[1],i+1),encoding='utf-8-sig')); D['name']=d['capsuleName'].split(' - ',1)[1]
    del_=[]
    for l in D['l']: pass
json.dump(out,open(sys.argv[2],'w'),separators=(',',':'),ensure_ascii=False)
