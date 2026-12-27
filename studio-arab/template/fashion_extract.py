import py_aep, json, re, sys, glob
def r(v):
    if isinstance(v,float): return round(v,3) if abs(v-round(v))>1e-4 else round(v)
    if isinstance(v,(list,tuple)): return [r(a) for a in v]
    return v
def hexc(c): return '#%02x%02x%02x'%tuple(round(max(0,min(1,x))*255) for x in c[:3])
def shape(v): return [r([list(p) for p in v.vertices]), r([list(p) for p in v.in_tangents]), r([list(p) for p in v.out_tangents]), 1 if v.closed else 0]
CTRL={}
def expr_of(p):
    return p.expression.strip() if p.expression_enabled and p.expression else ''
def conv(v, dims=None):
    if type(v).__name__ in('Shape','ShapeValue'): return shape(v)
    v=r(v)
    if dims and isinstance(v,list): v=v[:dims]
    return v
def prop(p, comp, dims=None, color=False):
    e=expr_of(p); x=None
    if e:
        m=re.match(r'(?:thisComp|comp\("([^"]+)"\))\.layer\("COLOR CONTROL"\)\.effect\("([^"]+)"\)',e)
        if m:
            c=CTRL.get(m.group(1) or comp, {}).get(m.group(2))
            if c: return c
            return hexc(p.value)
        if e=='loopOut("pingpong")': x='pp'
        elif e.startswith('loopOutDuration'): x='cy'
        elif e.startswith('time*'): x=['t',float(e[5:])]
        elif e.startswith('value + time'): x=['vt',float(e.split('*')[1])]
        elif e.startswith('wiggle'): x=['w']+[float(a) for a in e[7:-1].split(',')]
        elif e.startswith('content('): x=None
        elif e=='loopOut()': x='cy'
        elif 'getAnimationComposer' in e or 'ZODOSTUDIO' in e: x=None
        else: print('UNKNOWN EXPR',e[:80],file=sys.stderr)
    if color: return hexc(p.value)
    ks=list(p.keyframes or [])
    if not ks:
        v=conv(p.value,dims)
        return {'v':v,'x':x} if x else v
    out=[]
    for i,k in enumerate(ks):
        item=[r(k.time), conv(k.value,dims)]
        if i<len(ks)-1:
            n=ks[i+1]; o=str(k.out_interpolation_type); inn=str(n.in_interpolation_type)
            if o.endswith('6614'): item.append('h')
            elif o.endswith('6612') and inn.endswith('6612'): item.append(0)
            else:
                a,b=k.value,n.value; dt=n.time-k.time
                oe=k.out_temporal_ease[0]; ie=n.in_temporal_ease[0]
                if isinstance(a,(int,float)): avg=(b-a)/dt
                elif type(a).__name__ in('Shape','ShapeValue'): avg=1/dt
                elif len(k.out_temporal_ease)==1: avg=sum((q-w)**2 for q,w in zip(b,a))**0.5/dt
                else: avg=(b[0]-a[0])/dt
                x1=oe.influence/100; x2=1-ie.influence/100
                if abs(avg)<1e-6: y1,y2=0.0,1.0
                else: y1=x1*oe.speed/avg; y2=1-(1-x2)*ie.speed/avg
                item.append(r([x1,y1,x2,y2]))
                to=getattr(k,'out_spatial_tangent',None); ti=getattr(n,'in_spatial_tangent',None)
                if to is not None and ti is not None and (any(abs(q)>0.5 for q in to) or any(abs(q)>0.5 for q in ti)): item+= [r(list(to)[:2]), r(list(ti)[:2])]
        out.append(item)
    d={'k':out}
    if x: d['x']=x
    return d
def get(g,name):
    for q in g.properties:
        if q.match_name==name: return q
def transform(l,comp,C,lw,lh):
    g=get(l,'ADBE Transform Group'); t={}
    isav=type(l).__name__=='AVLayer'
    a=get(g,'ADBE Anchor Point'); p=get(g,'ADBE Position')
    if a.is_modified or a.keyframes: t['a']=prop(a,comp,2)
    else: t['a']=r([lw/2,lh/2]) if isav else [0,0]
    if p.dimensions_separated:
        t['px']=prop(get(g,'ADBE Position_0'),comp); t['py']=prop(get(g,'ADBE Position_1'),comp)
    elif p.is_modified or p.keyframes: t['p']=prop(p,comp,2)
    else: t['p']=r([C.width/2,C.height/2])
    for key,mn,d in [('s','ADBE Scale',[100,100]),('r','ADBE Rotate Z',0),('o','ADBE Opacity',100)]:
        q=get(g,mn)
        if q.is_modified or q.keyframes or expr_of(q): t[key]=prop(q,comp,2 if key=='s' else None)
    return t
def vals(g):
    return {q.match_name:q for q in g.properties}
def items(g,comp):
    out=[]
    for q in g.properties:
        if not q.enabled: continue
        m=q.match_name; v=vals(q) if getattr(q,'properties',None) is not None else {}
        P=lambda n,**kw: prop(v[n],comp,**kw)
        if m=='ADBE Vector Group':
            inner=items(v['ADBE Vectors Group'],comp); tr={}
            tv=vals(v['ADBE Vector Transform Group'])
            for key,mn in [('a','ADBE Vector Anchor'),('p','ADBE Vector Position'),('s','ADBE Vector Scale'),('r','ADBE Vector Rotation'),('o','ADBE Vector Group Opacity')]:
                pp=tv.get(mn)
                if pp is not None and (pp.is_modified or pp.keyframes): tr[key]=prop(pp,comp)
            out.append({'t':'g','i':inner,'tr':tr})
        elif m=='ADBE Vector Shape - Rect': out.append({'t':'r','s':P('ADBE Vector Rect Size'),'p':P('ADBE Vector Rect Position'),'rd':P('ADBE Vector Rect Roundness')})
        elif m=='ADBE Vector Shape - Ellipse': out.append({'t':'e','s':P('ADBE Vector Ellipse Size'),'p':P('ADBE Vector Ellipse Position')})
        elif m=='ADBE Vector Shape - Group': out.append({'t':'p','d':P('ADBE Vector Shape')})
        elif m=='ADBE Vector Shape - Star': out.append({'t':'s','type':r(v['ADBE Vector Star Type'].value),'n':P('ADBE Vector Star Points'),'p':P('ADBE Vector Star Position'),'rot':P('ADBE Vector Star Rotation'),'or':P('ADBE Vector Star Outer Radius'),'ir':P('ADBE Vector Star Inner Radius') if 'ADBE Vector Star Inner Radius' in v else 0,'ord':P('ADBE Vector Star Outer Roundess'),'ird':P('ADBE Vector Star Inner Roundess') if 'ADBE Vector Star Inner Roundess' in v else 0})
        elif m=='ADBE Vector Graphic - Fill': out.append({'t':'f','c':P('ADBE Vector Fill Color',color=True),'o':P('ADBE Vector Fill Opacity')})
        elif m=='ADBE Vector Graphic - Stroke': out.append({'t':'k','c':P('ADBE Vector Stroke Color',color=True),'w':P('ADBE Vector Stroke Width'),'o':P('ADBE Vector Stroke Opacity'),'cap':r(v['ADBE Vector Stroke Line Cap'].value),'join':r(v['ADBE Vector Stroke Line Join'].value)})
        elif m=='ADBE Vector Filter - PB': out.append({'t':'pb','a':P('ADBE Vector PuckerBloat Amount')})
        elif m=='ADBE Vector Filter - RC': out.append({'t':'rc','r':P('ADBE Vector RoundCorner Radius')})
        elif m=='ADBE Vector Filter - Twist': out.append({'t':'tw','a':P('ADBE Vector Twist Angle'),'c':P('ADBE Vector Twist Center')})
        elif m=='ADBE Vector Filter - Zigzag': out.append({'t':'zz','s':P('ADBE Vector Zigzag Size'),'d':P('ADBE Vector Zigzag Detail'),'sm':r(v['ADBE Vector Zigzag Points'].value) if 'ADBE Vector Zigzag Points' in v else 1})
        elif m=='ADBE Vector Filter - Trim': out.append({'t':'tm','s':P('ADBE Vector Trim Start'),'e':P('ADBE Vector Trim End'),'o':P('ADBE Vector Trim Offset')})
        elif m.startswith('ADBE Vector') and m not in('ADBE Vector Materials Group',): print('UNKNOWN ITEM',m,file=sys.stderr)
    return out
def fx(l,comp):
    out={}
    par=get(l,'ADBE Effect Parade')
    for e in (par.properties if par else []):
        if not e.enabled: continue
        v=vals(e); m=e.match_name; P=lambda n,**kw: prop(v[n],comp,**kw)
        if m=='ADBE Fill': out['fill']=P('ADBE Fill-0002',color=True)
        elif m=='ADBE Tint': out['tint']=[P('ADBE Tint-0001',color=True),P('ADBE Tint-0002',color=True)]
        elif m=='ADBE Drop Shadow': out['ds']={'c':P('ADBE Drop Shadow-0001',color=True),'o':P('ADBE Drop Shadow-0002'),'dir':P('ADBE Drop Shadow-0003'),'d':P('ADBE Drop Shadow-0004'),'b':P('ADBE Drop Shadow-0005')}
        elif m=='CC RepeTile': out['tile']=[P('CC RepeTile-000%d'%i) for i in (1,2,3,4)]
        elif m=='ADBE WRPMESH': out['warp']=P('ADBE WRPMESH-0003'); out['warpStyle']=r(v['ADBE WRPMESH-0001'].value)
        elif m=='ADBE Echo': out['echo']=[P('ADBE Echo-0001'),P('ADBE Echo-0002'),P('ADBE Echo-0005'),P('ADBE Echo-0004')]
        elif m!='ADBE Color Control' and not m.startswith(('Pseudo','ADBE Slider','ADBE Checkbox')): print('UNKNOWN FX',m,file=sys.stderr)
    st=get(l,'ADBE Layer Styles')
    for g in (st.properties if st else []):
        if getattr(g,'properties',None) is None or not g.enabled: continue
        v=vals(g); P=lambda n,**kw: prop(v[n],comp,**kw)
        if g.match_name=='frameFX/enabled': out['line']={'c':P('frameFX/color',color=True),'s':P('frameFX/size')}
        elif g.match_name=='dropShadow/enabled': out['sh']={'o':P('dropShadow/opacity'),'a':P('dropShadow/localLightingAngle'),'d':P('dropShadow/distance'),'b':P('dropShadow/blur'),'c':P('dropShadow/color',color=True),'g':r(v['dropShadow/useGlobalAngle'].value) if 'dropShadow/useGlobalAngle' in v else 0}
    mk=get(l,'ADBE Mask Parade')
    if mk:
        ms=[prop(vals(a)['ADBE Mask Shape'],comp) for a in mk.properties if a.match_name=='ADBE Mask Atom']
        if ms: out['mask']=ms
    return out
def text(l,comp):
    g=get(l,'ADBE Text Properties'); d=get(g,'ADBE Text Document').value
    t={'s':d.text,'f':d.font.split('-')[0],'px':r(d.font_size),'tk':r(d.tracking),'ld':r(d.leading),'j':int(d.justification),'box':r(list(d.box_text_size)) if d.box_text and d.box_text_size else 0,'caps':1 if d.all_caps else 0,'fill':hexc(d.fill_color),'st':[hexc(d.stroke_color),r(d.stroke_width)] if d.apply_stroke else 0,'an':[]}
    for an in get(g,'ADBE Text Animators').properties:
        if not an.enabled: continue
        a={'sel':[]}
        for s in get(an,'ADBE Text Selectors').properties:
            if not s.enabled: continue
            v=vals(s); adv=vals(v['ADBE Text Range Advanced'])
            q={}
            for key,mn,dflt in [('s','ADBE Text Percent Start',0),('e','ADBE Text Percent End',100),('o','ADBE Text Percent Offset',0)]:
                pp=v[mn]
                if pp.is_modified or pp.keyframes: q[key]=prop(pp,comp)
            q['by']=r(adv['ADBE Text Range Type2'].value); q['mode']=r(adv['ADBE Text Selector Mode'].value); q['shape']=r(adv['ADBE Text Range Shape'].value)
            q['amt']=prop(adv['ADBE Text Selector Max Amount'],comp) if 'ADBE Text Selector Max Amount' in adv else 100
            q['rnd']=r(adv['ADBE Text Randomize Order'].value)
            if q['rnd']: q['seed']=prop(adv['ADBE Text Random Seed'],comp)
            q['lo']=r(adv['ADBE Text Levels Min Ease'].value); q['hi']=r(adv['ADBE Text Levels Max Ease'].value)
            a['sel'].append(q)
        for pp in get(an,'ADBE Text Animator Properties').properties:
            if not pp.is_modified: continue
            key={'ADBE Text Position 3D':'p','ADBE Text Scale 3D':'sc','ADBE Text Opacity':'op','ADBE Text Rotation':'rot','ADBE Text Fill Color':'fc'}.get(pp.match_name)
            if key is None: print('UNKNOWN TEXT PROP',pp.match_name,file=sys.stderr); continue
            a[key]=hexc(pp.value) if key=='fc' else r(list(pp.value)[:2] if key in('p','sc') else pp.value)
        t['an'].append(a)
    return t

def eff(l):
    out={}
    par=get(l,'ADBE Effect Parade')
    for e in (par.properties if par else []):
        if e.enabled: out[e.name]={p.name:(r(p.value) if not isinstance(p.value,(dict,)) else 0) for p in e.properties if getattr(p,'properties',None) is None and p.value is not None}
    return out
def marks(l):
    g=None
    for q in l.properties:
        if q.match_name=='ADBE Marker': g=q
    return [(r(k.time),k.value.comment) for k in (g.keyframes or [])] if g else []
def keys1(p):
    # keyframes of an expression selector amount (x of a 3-vector)
    K=list(p.keyframes); out=[]
    for i,k in enumerate(K):
        item=[r(k.time), r(k.value[0])]
        if i<len(K)-1:
            n=K[i+1]; o=str(k.out_interpolation_type); inn=str(n.in_interpolation_type)
            if o.endswith('6614'): item.append('h')
            else:
                oe=k.out_temporal_ease[0]; ie=n.in_temporal_ease[0]; x1=oe.influence/100; x2=1-ie.influence/100
                avg=(n.value[0]-k.value[0])/(n.time-k.time)
                if o.endswith('6612') and inn.endswith('6612'): item.append(0)
                elif abs(avg)<1e-6: item.append(r([x1,0,x2,1]))
                else: item.append(r([x1,x1*oe.speed/avg,x2,1-(1-x2)*ie.speed/avg]))
        out.append(item)
    return out
def text2(l,comp):
    g=get(l,'ADBE Text Properties'); d=get(g,'ADBE Text Document').value
    t={'s':d.text,'f':d.font,'px':r(d.font_size),'tk':r(d.tracking),'ld':r(d.leading),'j':int(d.justification),'box':r(list(d.box_text_size)) if d.box_text and d.box_text_size else 0,'fill':hexc(d.fill_color),'st':[hexc(d.stroke_color),r(d.stroke_width)] if d.apply_stroke else 0,'an':[]}
    E=eff(l); M=marks(l); tin=r(l.in_point)
    mo=get(g,'ADBE Text More Options'); ap=get(mo,'ADBE Text Anchor Point Align')
    if ap.expression_enabled and 'anchor point' in ap.expression: t['ga']=-E['anchor point']['Slider']
    seen=set()
    for an in get(g,'ADBE Text Animators').properties:
        if not an.enabled: continue
        sels=list(get(an,'ADBE Text Selectors').properties); props=list(get(an,'ADBE Text Animator Properties').properties)
        P={p.match_name[10:]:p for p in props}
        ex=[s for s in sels if s.match_name=='ADBE Text Expressible Selector' and s.enabled]
        rg=[s for s in sels if s.match_name=='ADBE Text Selector' and s.enabled]
        if ex:
            v=vals(ex[0]); am=v['ADBE Text Expressible Amount']; e=am.expression; by=r(v['ADBE Text Range Type2'].value)
            if 'ZODOSTUDIO' in e:
                z=[n for n in E if n.startswith('IN [Cha]')]
                if not z or 'zd' in seen: continue
                seen.add('zd'); c=E[z[0]]; m=[a for a,b in M if b=='IN'][0]
                t['an'].append({'kind':'zd','in':tin,'at':m,'style':c['Style'],'delay':c['Delay']}); continue
            if 'getAnimationComposer' in e:
                z=[n for n in E if n.startswith('AC IN [XAT]')]
                if not z: continue
                c=E[z[0]]; m=M[0][0]
                t['an'].append({'kind':'xat','in':tin,'at':m,'delay':c['Delay'],'freq':c['Frequency'],'decay':c['Decay'],'p':c['Position'],'sc':c['Scale']}); continue
            if not am.keyframes: continue
            import re
            mm=re.search(r'range = random\(([\d.]+), *1\)',e)
            a={'kind':'cus','by':by,'k':keys1(am),'delay':E['delay']['Slider'],'out':E['out animation']['Checkbox'],'lo':float(mm.group(1)) if mm else 1}
            for key,pp in P.items():
                if not (pp.is_modified or pp.expression_enabled): continue
                x=pp.expression or ''
                if key=='Position 3D':
                    if 'horizontal move' in x: a['p']=[-E['horizontal move']['Slider'],0]
                    elif 'value[1]' in x: a['p']=[0,r(pp.value[1]*E['vertical move']['Slider']/100)]
                    elif 'vertical move' in x: a['p']=[0,-E['vertical move']['Slider']]
                    elif any(pp.value[:2]): a['p']=r(list(pp.value[:2]))
                elif key=='Scale 3D': a['sc']=r(list(pp.value[:2]))
                elif key=='Rotation': a['rot']=r(pp.value)
            # the spin-in animator rests at full strength; its leftover "vertical move" would park the title off the page, so it only spins
            if a['k'][len(a['k'])//2-1][1] and 'p' in a: del a['p']
            if any(k in a for k in ('p','sc','rot')): t['an'].append(a)
            continue
        if not rg or 'Line Spacing' in P: continue
        v=vals(rg[0]); adv=vals(v['ADBE Text Range Advanced'])
        a={'kind':'rg','by':r(adv['ADBE Text Range Type2'].value),'shape':r(adv['ADBE Text Range Shape'].value),'op':r(P['Opacity'].value)}
        st=v['ADBE Text Percent Start']; off=v['ADBE Text Percent Offset']
        if st.keyframes: a['s']=prop(st,comp)
        if off.expression_enabled and 'getAnimationComposer' in off.expression: a['law']=[tin,M[0][0]]
        t['an'].append(a)
    return t
def preset(l,comp):
    E=eff(l); M=marks(l); out={}
    for n,c in E.items():
        if n.startswith('AC IN [YRH]'): out['pop']=[r(l.in_point),M[0][0],c['Number of bounces'],c['Scale']]
        if n.startswith('AC FX [OTB]'): out['otb']=[r(l.in_point),c['Intensity']/100,c['XY Motion Range'],c['X Frequency'],c['Y Frequency'],c['Y Time Offset'],c['Angle'],c['Angle Frequency'],c['Angle Time Offset']]
    return out
import shutil,os
DATA=[]; FILES={}
os.makedirs('mg/png',exist_ok=True)  # reference copies only: the studio draws its own stickers
for n in range(1,7):
    pr=py_aep.parse(glob.glob(f'mg/s{n}/ae/*.aep')[0]).project
    comps={c.id:c for c in pr.compositions}
    rc=[c for c in pr.compositions if c.name==f'0{n}-Scene'][0]; root=rc.name; out={}
    keys={}
    def ck(c):
        if c.id not in keys:
            same=sum(1 for k in keys.values() if k.split('~')[0]==c.name); keys[c.id]=c.name+('~%d'%same if same else '')
        return keys[c.id]
    def walk(C):
        name=ck(C)
        if name in out: return
        L=[]; out[name]={'w':C.width,'h':C.height,'l':L}
        layers=list(C.layers); idx={l.id:i for i,l in enumerate(layers)}
        for i,l in enumerate(layers):
            ty=type(l).__name__
            src=getattr(l,'source',None)
            lw=getattr(src,'width',C.width) if src is not None else C.width; lh=getattr(src,'height',C.height) if src is not None else C.height
            q={'i':i,'in':r(l.in_point),'out':r(l.out_point)}
            if l.start_time: q['st']=r(l.start_time)
            if not l.enabled: q['off']=1
            if l.parent is not None: q['par']=idx[l.parent.id]
            tm=getattr(l,'track_matte_layer',None)
            if tm is not None:
                mt=str(l.track_matte_type)
                if mt.endswith('5013'): q['matte']=idx[tm.id]
                elif not mt.endswith('5012'): raise SystemExit('matte '+mt)
            q['tr']=transform(l,root,C,lw,lh); q['fx']=fx(l,root)
            bo=get(get(l,'ADBE Layer Styles'),'ADBE Blend Options Group') if get(l,'ADBE Layer Styles') is not None else None
            ab=get(bo,'ADBE Adv Blend Group') if bo is not None else None
            fo=get(ab,'ADBE Layer Fill Opacity2') if ab is not None else None
            if fo is not None and fo.is_modified and fo.value==0: q['hollow']=1
            q.update(preset(l,root))
            if ty=='ShapeLayer': q['k']='s'; q['sh']=items(get(l,'ADBE Root Vectors Group'),root)
            elif ty=='TextLayer': q['k']='t'; q['t']=text2(l,root)
            else:
                q['w'],q['h']=lw,lh
                import re
                if re.fullmatch(r'Image \d+',src.name): q['k']='m'; q['n']=int(src.name.split()[1])
                elif src.id in comps: q['k']='c'; q['c']=ck(comps[src.id]); walk(comps[src.id])
                elif src.name.endswith('.png'):
                    q['k']='i'; key=re.sub(r'[^a-z0-9]','',src.name[:-4].lower()); q['f']=key
                    FILES[key]=(src.name,str(src.main_source.file))
                else: q['k']='solid'; q['col']=hexc(src.main_source.color)
            L.append(q)
    walk(rc)
    DATA.append({'root':root,'c':out})
import pathlib
for key,(name,_) in FILES.items():
    f=[p for p in glob.glob(f'mg/s*/ae/(Footage)/**/*.png',recursive=True) if os.path.basename(p)==name][0]
    shutil.copy(f,f'mg/png/{key}.png')
json.dump(DATA,open('mg/fs.json','w'),separators=(',',':'),ensure_ascii=False)
print(sorted(FILES), os.path.getsize('mg/fs.json'))
