"""Reads "Urban Billboard Mockups.prproj" (9 billboard mockups) into data.json, and cuts the nine shots and masks to the part the portrait template needs.
usage: urban_extract.py "<Premiere Pro folder>" <out folder> [--video]
data.json is the UB_DATA constant in tpl.js; <out>/urban/ goes to studio-arab/urban/."""
import sys
SRC,OUT=sys.argv[1],sys.argv[2]
import xml.etree.ElementTree as ET,base64,sys,re,gzip,json,math,os,subprocess
A=os.path.join(SRC,'Assets')
r=ET.fromstring(gzip.open(os.path.join(SRC,'Urban Billboard Mockups.prproj')).read())
ids={e.get('ObjectID'):e for e in r if e.get('ObjectID')}
uids={e.get('ObjectUID'):e for e in r if e.get('ObjectUID')}
def get(el):
    if el is None: return None
    if el.get('ObjectRef'): return ids.get(el.get('ObjectRef'))
    if el.get('ObjectURef'): return uids.get(el.get('ObjectURef'))
def T(t): return round(int(t)/254016000000,3)
def params(comp):
    out=[]
    for p in comp.findall('.//Params/Param'):
        q=get(p)
        if q is None: continue
        n=q.findtext('Name') or ''
        sk=q.findtext('StartKeyframe') or ''
        kf=q.findtext('Keyframes')
        v=sk.split(',')[1] if ',' in sk else q.findtext('CurrentValue')
        if kf:
            ks=[k.split(',')[:2] for k in kf.split(';') if k]
            v='KF%d '%len(ks)+' '.join(f'{T(int(a))}:{":".join(str(round(float(x),4)) if x.replace(".","").replace("-","").isdigit() else x for x in b.split(":"))}' for a,b in (ks[0],ks[len(ks)//2],ks[-1]))
        out.append(f'{n}={v}')
    return out
def raw(comp):
    d={}
    for p in comp.findall('.//Params/Param'):
        q=get(p)
        if q is None: continue
        n=q.findtext('Name'); kf=q.findtext('Keyframes'); sk=q.findtext('StartKeyframe') or ''
        if kf: d[n]=[(T(int(k.split(',')[0])),k.split(',')[1]) for k in kf.split(';') if k]
        else: d[n]=sk.split(',')[1] if ',' in sk else q.findtext('CurrentValue')
    return d
seqs={}
for s in r.findall('Sequence'):
    for tg in s.findall('.//TrackGroups/TrackGroup'):
        g=get(tg.find('Second'))
        if g is None or g.tag!='VideoTrackGroup': continue
        w,h=map(int,g.findtext('.//FrameRect').split(',')[2:])
        clips=[]
        for i,t in enumerate(g.findall('.//Tracks/Track')):
            for ci in get(t).findall('.//ClipItems/TrackItems/TrackItem'):
                c=get(ci); sub=get(c.find('.//ClipTrackItem/SubClip')); nm=sub.findtext('Name')
                ch=get(c.find('.//ClipTrackItem/ComponentOwner/Components')); fx={}
                if ch is not None:
                    for comp in ch.findall('.//ComponentChain/Components/Component'):
                        k=get(comp); fx[(k.findtext('MatchName') or '?').replace('AE.ADBE ','')]=raw(k)
                txt=None
                clips.append((i+1,nm,fx))
        seqs[s.findtext('Name')]=(w,h,clips)
def pt(v): return [float(x) for x in v.split(':')]
def at(v,i):
    return pt(v[min(i,len(v)-1)][1]) if isinstance(v,list) else pt(v)
out={}
out={}
for n in range(1,10):
    k=f'S0{n}'; W,H,clips=seqs[k+'.Render']; faces=[]
    for tr,nm,fx in clips:
        if '.Screen' not in nm: continue
        sw,sh,sc=seqs[nm]; m=fx.get('Motion',{}); pin=fx['Corner Pin']
        pos=pt(m.get('Position','0.5:0.5')); scy=float(m.get('Scale',m.get('Scale Height','100')))/100
        scx=scy if m.get(' ')=='true' else float(m.get('Scale Width','100'))/100
        frames=[]
        for f in range(241):
            q=[]
            for c in ('Upper Left','Upper Right','Lower Right','Lower Left'):
                x,y=at(pin[c],f)
                dx,dy=(x*sw-sw/2)*scx,(y*sh-sh/2)*scy; an=math.radians(float(m.get('Rotation','0'))); q+=[pos[0]*W+dx*math.cos(an)-dy*math.sin(an), pos[1]*H+dx*math.sin(an)+dy*math.cos(an)]
            frames.append([round(v,1) for v in q])
        _,cn,cfx=sc[0]; cm=cfx.get('Motion',{}); cw,ch_,_=seqs[cn]
        cp=pt(cm.get('Position','0.5:0.5')); rot=math.radians(float(cm.get('Rotation','0'))); s=float(cm.get('Scale','100'))/100
        src=[]
        for sx,sy in ((0,0),(sw,0),(sw,sh),(0,sh)):
            dx,dy=sx-cp[0]*sw,sy-cp[1]*sh
            src+=[round(cw/2+(dx*math.cos(rot)+dy*math.sin(rot))/s,1), round(ch_/2+(-dx*math.sin(rot)+dy*math.cos(rot))/s,1)]
        faces.append(dict(name=nm,src=src,dst=frames,content=cn,csize=[cw,ch_]))
    out[k]=faces
# text strings
TXT={1:["Go beyond|Flow freely|Become more","Still waters within|Endless strength beyond"],
2:["Lift your face, lift spirit|Let the world notice you","Shine Bright|Color Lasts|Power Seduce"],
3:["Big Sale|Don't miss out!","Bonus"],4:["Coworking for teams|Grow Together","Your Space"],
5:["Elegance meets ease","Urban Edge"],6:["Time to relax|Travel awaits you","Booking 995-887"],
7:["Own your look|Leave the shadows behind","comfort"],8:["Strength|in warmth|Life in bloom","Pure Vitality"],
9:["Velvet Touch","Be Bold|Shine"]}
SIZE={1:(220,120),2:(140,90),3:(120,120),4:(60,52),5:(290,210),6:(210,70),7:(90,90),8:(50,42),9:(65,140)}
FONT={1:("rb700","mt500"),2:("pf400","rb300i"),3:("rb900","mt400i"),4:("pf400","pf400"),5:("mt400","mt400"),6:("bb400","mt700"),7:("in700","bc600"),8:("pf700","pf400"),9:("bc600","pf400")}
def lay(m,w,h,lw,lh):
    a=pt(m.get('Anchor Point','0.5:0.5')); p=pt(m.get('Position','0.5:0.5'))
    return [p[0]*w-a[0]*lw, p[1]*h-a[1]*lh]
scenes=[]
for n in range(1,10):
    k=f'S0{n}'; faces=out[k]; cw,ch,clips=seqs[k+'.Color']; items=[]
    for tr,nm,fx in clips:
        op=fx.get('Opacity',{}).get('Opacity'); fade=[op[0][0],op[-1][0]] if isinstance(op,list) else [0,0]
        m=fx.get('Motion',{})
        mm=re.match(r'S0\d\.Text 0(\d)\.Color',nm)
        if mm:
            i=int(mm[1]); tn=f'{k}.Text 0{i}'; lw,lh,tc=seqs[tn]; x,y=lay(m,cw,ch,lw,lh)
            pos=pt(tc[0][2]['Text']['Position']) if 'Position' in tc[0][2]['Text'] else None
            items.append(dict(k='t',i=i,box=[round(x),round(y),lw,lh],x=round(x+pos[0]*lw),y=round(y+pos[1]*lh),al='center' if .4<pos[0]<.56 else 'right' if pos[0]>.56 else 'left',rel=round(pos[0],3),text=TXT[n][i-1],size=SIZE[n][i-1],font=FONT[n][i-1],fade=fade))
        elif nm.endswith('.Logo'):
            lw,lh,lc=seqs[nm]; x,y=lay(m,cw,ch,lw,lh); _,png,pf=lc[0]; lm=pf['Motion']
            ps={'Circle Logo.png':(1000,1000),'Rectangle Logo.png':(1000,300),'Long Rectangle Logo.png':(1500,300)}[png]
            p=pt(lm['Position']); s=float(lm['Scale'])/100
            items.append(dict(k='l',cx=round(x+p[0]*lw),cy=round(y+p[1]*lh),w=round(ps[0]*s),h=round(ps[1]*s),shape=png.split(' Logo')[0],fade=fade))
    # camera: the crop (in 3840x2160 source px) that holds the whole board, and its centre over time
    lo=[min(v for f in faces for v in f['dst'][i][0::2]) for i in range(241)]
    hi=[max(v for f in faces for v in f['dst'][i][0::2]) for i in range(241)]
    bw=max(b-a for a,b in zip(lo,hi)); crop=max(1215,round(bw*1.05))
    c=[(a+b)/2 for a,b in zip(lo,hi)]
    ks=list(range(0,241,6))
    x0=max(0,int(min(c[i] for i in ks)-crop/2))//4*4; x1=min(3840,int(max(c[i] for i in ks)+crop/2)+4)//4*4
    mask=os.path.exists(f'{A}/{k}.Mask.mp4')
    scenes.append(dict(n=n,csize=[cw,ch],crop=crop,vx=x0,vw=x1-x0,mask=int(mask),cx=[round(c[i]) for i in ks],
        faces=[dict(src=f['src'],dst=[[round(v) for v in f['dst'][i]] for i in ks]) for f in faces],items=items))
json.dump(scenes,open(os.path.join(OUT,'data.json'),'w'),separators=(',',':'))
if '--video' in sys.argv:
    os.makedirs(os.path.join(OUT,'urban'),exist_ok=True)
    for s in scenes:
        n=s['n']; H=1440; W=round(s['vw']*H/2160/2)*2
        vf=f"crop={s['vw']}:2160:{s['vx']}:0,scale={W}:{H}:flags=lanczos"
        subprocess.run(['ffmpeg','-v','error','-y','-i',f'{A}/S0{n}.mp4','-an','-vf',vf+',format=yuv420p','-c:v','libx264','-preset','slow','-crf','28','-g','15','-movflags','+faststart',f'{OUT}/urban/s{n}.mp4'],check=True)
        if s['mask']:
            subprocess.run(['ffmpeg','-v','error','-y','-i',f'{A}/S0{n}.Mask.mp4','-an','-vf',vf.replace(f':{H}:',f':{H}:')+',format=gray,format=yuv420p','-c:v','libx264','-preset','slow','-crf','26','-g','15','-movflags','+faststart',f'{OUT}/urban/s{n}m.mp4'],check=True)
    for s in scenes: subprocess.run(['ffmpeg','-v','error','-y','-i',f"{OUT}/urban/s{s['n']}.mp4",'-frames:v','1','-vf','scale=-2:960','-q:v','5',f"{OUT}/urban/p{s['n']}.jpg"],check=True)
