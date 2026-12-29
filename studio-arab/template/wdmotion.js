/* Editing layer for Clip to Cartoon (added by wdmotion.py): shot changes every ~2 s, rounded recolourable layout, cut transitions, livelier character. */
var mkV=null,mkBuf=null,mkAcc=[["#d5203a","red"],["#e8a21c","gold"],["#0f9d8a","teal"],["#2f6bff","blue"],["#7a4bd6","violet"]];
function mkCount(s){let g=s.end-s.start;return s.shots&&s.shots.length?s.shots.length+1:Math.max(1,Math.min(150,Math.round(g/2.2)))}
/* which edit shot are we in: index across the whole video, seconds into it, its length, and its framing */
function mkShot(o,e){
  let g=Math.max(.5,Math.min(o.end,Ue||o.end)-o.start),c=mkCount(o),
      b=o.shots&&o.shots.length?[o.start,...o.shots.map(s=>s.t),o.start+g]:Array.from({length:c+1},(_,j)=>o.start+g*j/c),j=0;
  while(j<b.length-2&&e>=b[j+1])j++;
  let k=j;for(let s of Be){if(s===o)break;k+=mkCount(s)}
  let a=Math.max(0,e-b[j]),len=Math.max(.5,b[j+1]-b[j]),
      size=["wide","medium","card","close","medium","card","wide","close"][k%8],
      props=(o.props||[]).some(p=>e>=(p.at??o.start)-.2),low=lt(o.act)||o.act==="sit"||o.env==="bedroom"||o.env==="car"||o.act==="fall_rise";
  if(o.story&&o.story.kind!=="man")size="wide";
  if(o.act==="walk_in"&&e-o.start<1.9)size="wide";
  if(size==="close"&&(low||props||(o.cast||[]).length))size="medium";
  if(size==="card"&&(o.quran||o.card||o.env==="bedroom"||ot.look!=="kinetic"||!io(o).length||Q0(e)))size="medium";
  return{k,j,a,len,size,start:b[j]-o.start,first:e-o.start<len&&j===0}
}
/* framing is a crop of the camera's view (no camera move, so walls never get in the way) */
function mkFrame(cam,c,o,W,H){
  let s=mkV;if(!s)return;
  let z={wide:1,medium:1.55,close:2.3,card:1.3}[s.size];
  if(lt(o.act))z=Math.min(z,1.25);
  z*=1+.07*Math.min(1,s.a/s.len);
  let p=new se.Vector3;
  if(Ge&&Ge.bones.head&&Ge.obj.visible)Ge.obj.updateMatrixWorld(!0),Ge.bones.head.getWorldPosition(p);else p.set(c.man.position.x,c.man.position.y+1.55,c.man.position.z);
  if(z<1.12){cam.setViewOffset(W,H,W*(1-1/z)/2,H*(1-1/z)/2,W/z,H/z);return}
  cam.updateMatrixWorld();p.project(cam);
  if(!(p.z<1))return;
  let w=W/z,h=H/z,side=s.size==="close"?[.5,.42,.58][s.k%3]:s.size==="medium"?[.5,.4,.6][s.k%3]:.5,
      x=(p.x+1)/2*W-w*side,y=(1-p.y)/2*H-h*(s.size==="close"?.4:s.size==="card"?.34:.3);
  x=Math.max(0,Math.min(W-w,x));y=Math.max(0,Math.min(H-h,y));
  cam.setViewOffset(W,H,x,y,w,h)
}
var mkOut=q=>1-Math.pow(1-Math.max(0,Math.min(1,q)),3),
    mkBack=q=>{q=Math.max(0,Math.min(1,q))-1;return 1+q*q*(2.4*q+1.4)};
/* the 3D picture in a rounded card on a flat colour page, with the spoken words arriving one by one */
function mkCard(g,W,H,o,r,s){
  if(g===oi&&!Ct)s={...s,a:s.len};
  let u=W/1080,acc=ot.acc||mkAcc[0][0],
      th=[["#f3eee4","#17131a",acc],["#141117","#ffffff",acc],[acc,"#ffffff","#17131a"]][Math.floor(s.k/3)%3];
  mkBuf||(mkBuf=document.createElement("canvas"));mkBuf.width!==W&&(mkBuf.width=W,mkBuf.height=H);
  let b=mkBuf.getContext("2d");b.clearRect(0,0,W,H);b.drawImage(g.canvas,0,0,W,H);
  g.save();g.filter="none";g.globalAlpha=1;g.fillStyle=th[0];g.fillRect(0,0,W,H);
  /* faint giant keyword and a ring behind the card */
  let kw=Pt(o),words=io(o),key=kw?kw.i:words.reduce((m,w,i)=>w.length>words[m].length?i:m,0),rtl=/[\u0600-\u06FF]/.test(words.join("")),
      font=px=>`900 ${Math.round(px)}px "IBM Plex Sans Arabic","Noto Sans Arabic","Inter",system-ui`;
  g.textAlign="center";g.textBaseline="middle";g.direction=rtl?"rtl":"ltr";
  g.globalAlpha=.07;g.fillStyle=th[1];g.font=font(430*u);g.fillText(words[key],W/2+(rtl?1:-1)*(30-60*s.a/s.len)*u,H*.2,W*1.3);
  g.globalAlpha=1;let q=mkBack(s.a/.45);
  g.strokeStyle=th[2];g.lineWidth=16*u;g.beginPath();g.arc(s.k%2?W*.9:W*.1,H*.385,150*u*q,-1.2+s.a*.5,3.9+s.a*.5);g.stroke();
  let x=W*.065,w=W*.87,y=H*.37,h=H*.575,rad=72*u,cy=y+h/2+(1-q)*H*.16,sc=.9+.1*q;
  g.save();g.translate(W/2,cy);g.scale(sc,sc);g.rotate((1-q)*(s.k%2?.05:-.05));g.translate(-W/2,-y-h/2);
  g.fillStyle=th[2];g.beginPath();g.roundRect(x+(s.k%2?-1:1)*30*u,y+34*u,w,h,rad);g.fill();
  g.shadowColor="rgba(0,0,0,.3)";g.shadowBlur=40*u;g.shadowOffsetY=18*u;g.beginPath();g.roundRect(x,y,w,h,rad);g.fillStyle="#000";g.fill();g.shadowColor="transparent";
  g.clip();let sh=Math.min(H,W*h/w),sw=sh*w/h;g.drawImage(mkBuf,(W-sw)/2,Math.max(0,Math.min(H-sh,H*.34-sh*.3)),sw,sh,x,y,w,h);g.restore();
  /* headline: up to six words around the moment, keyword bigger and coloured */
  let at=j0(o,Math.max(.5,Math.min(o.end,Ue||o.end)-o.start)),said=words.filter((w,i)=>(at[i]??0)<=s.start+.05).length,
      from=Math.max(0,Math.min(words.length-6,said-3));
  let list=words.slice(from,from+6).map((t,i)=>({t,i:from+i})),px=108*u,lines,max=W*.86;
  for(;;){lines=[[]];let used=0;for(let m of list){m.px=m.i===key?px*1.45:px;g.font=font(m.px);m.w=g.measureText(m.t).width;let gap=px*.28;if(used&&used+gap+m.w>max)lines.push([]),used=0;used+=(used?gap:0)+m.w;lines[lines.length-1].push(m)}
    if(lines.length<=3&&list.every(m=>m.w<=max)||px<50*u)break;px*=.9}
  let lh=px*1.38,ty=H*.2-(lines.length-1)*lh/2,n=0;
  for(let line of lines){let gap=px*.28,tot=line.reduce((v,m)=>v+m.w,0)+gap*(line.length-1),cx=rtl?W/2+tot/2:W/2-tot/2;
    for(let m of line){let born=Math.max((at[m.i]??0)-s.start-.05,.08+n*.07),p=mkOut((s.a-born)/.28),mx=rtl?cx-m.w/2:cx+m.w/2;cx+=(rtl?-1:1)*(m.w+gap);n++;
      if(p<=0)continue;g.save();g.globalAlpha=p;p<.95&&(g.filter=`blur(${((1-p)*16*u).toFixed(1)}px)`);g.translate(mx,ty+(1-p)*46*u);let z=1+.3*(1-p);g.scale(z,z);
      g.fillStyle=m.i===key?th[2]:th[1];g.font=font(m.px);g.fillText(m.t,0,0);
      if(m.i===key){let l=mkOut((s.a-born-.15)/.35)*m.w;g.fillStyle=th[2];g.beginPath();g.roundRect(rtl?m.w/2-l:-m.w/2,m.px*.66,l,12*u,6*u);g.fill()}
      g.restore()}
    ty+=lh}
  g.restore()
}
/* every edit point gets a moving transition, not only a change of place */
function mkCut(g,W,H,o,e,focus){
  let s=mkV;if(!s||lt(o.act))return;
  let i=Be.indexOf(o),prev=Be[i-1],next=Be[i+1],type=["whip","zoom","slide","zoom"][s.k%4],dir=s.k%2?1:-1,
      inSkip=s.j===0&&(!prev||prev.env!==o.env),left=s.len-s.a,
      lastShot=o.end-e<=left+.05,outSkip=lastShot&&(!next||next.env!==o.env);
  if(!inSkip&&s.a<.24)Xo(g,W,H,type,1-s.a/.24,focus,dir,!0);
  else if(!outSkip&&left<.14)Xo(g,W,H,["whip","zoom","slide","zoom"][(s.k+1)%4],.8*(1-left/.14),focus,-dir,!1)
}
/* change gesture from shot to shot while talking */
function mkPose(o){let p=o.pose||"talk";if((p!=="talk"&&p!=="talk2")||!mkV||o.act&&o.act!=="stand"&&o.act!=="walk_in")return p;return[p,"talk2","point",p,"heart","talk"][mkV.k%6]}
/* breathing, weight shift and head nods that follow the voice */
function mkLife(o,e){
  if(!Ge||!Ge.obj.visible||lt(o.act)||o.act==="sit"||o.act==="fall_rise")return;
  let v=Math.min(1,Eo(e)*1.6);
  Ge.obj.rotation.y+=Math.sin(e*1.3)*.1+Math.sin(e*2.9)*.03;Ge.obj.rotation.z=Math.sin(e*2.1)*.022;Ge.obj.rotation.x=v*.03;
  let h=Ge.bones.head;h&&(h.rotateX(Math.sin(e*7.5)*v*.11),h.rotateZ(Math.sin(e*1.9)*.05))
}
/* sounds for the edit: a swoosh on every new angle, a pop when the rounded card lands */
function mkCues(out){
  let k=0;
  Be.forEach((o,i)=>{let n=mkCount(o),g=o.end-o.start;
    for(let j=0;j<n;j++,k++){let t=o.shots&&o.shots.length&&j?o.shots[j-1].t:o.start+g*j/n;
      if(lt(o.act)||!k)continue;
      if(j||Be[i-1]&&Be[i-1].env===o.env)out.push({t:t-.14,k:"whoosh"});
      ["wide","medium","card","close","medium","card","wide","close"][k%8]==="card"&&out.push({t:t+.18,k:"pop"})}});
  return out
}
var mkSrc=null,mkCtx=null,mkRun=0;
/* preview: render only the effects (over silence) and play them beside the voice */
function mkPlay(from){
  mkHush();if(ot.sfx==="off"||!pt)return;
  let run=mkRun;mkCtx||(mkCtx=new AudioContext);mkCtx.resume();
  E0(new AudioBuffer({length:pt.length,sampleRate:pt.sampleRate,numberOfChannels:1})).then(b=>{
    if(run!==mkRun||!Ct)return;mkSrc=mkCtx.createBufferSource();mkSrc.buffer=b;mkSrc.connect(mkCtx.destination);mkSrc.start(0,Math.min(b.duration,vt.currentTime||from))}).catch(()=>{})
}
function mkHush(){mkRun++;try{mkSrc&&mkSrc.stop()}catch{}mkSrc=null}
/* timeline under the preview: scenes, angle changes, elements and the voice; click or drag to scrub, drag an edge to retime a scene */
var mkHue={},mkSig="",mkPainted=0;
function mkTL(){
  let bar=pe("#play")&&pe("#play").parentNode;if(!bar||pe("#mktl"))return;
  let box=document.createElement("div"),cv=document.createElement("canvas"),drag=null;
  box.id="mktl";box.dir="ltr";box.style.cssText="flex:none;overflow-x:auto;border:1px solid var(--ln);border-radius:12px;background:#0f0c20;display:none;width:100%;min-width:0;max-width:100%;contain:inline-size;box-sizing:border-box";
  cv.style.cssText="display:block;height:128px;touch-action:pan-y;cursor:pointer";box.appendChild(cv);mkArrange(box);
  let pps=()=>Math.max(box.clientWidth/Ue,38),
      at=ev=>{let r=cv.getBoundingClientRect();return[Math.max(0,Math.min(Ue,(ev.clientX-r.left)/pps())),ev.clientY-r.top]},
      edge=(t,y)=>y>22&&y<84?Be.findIndex((s,i)=>i&&Math.abs(s.start-t)*pps()<9):-1;
  cv.onpointerdown=ev=>{if(!Be.length||!Ue)return;Vt();let[t,y]=at(ev),i=edge(t,y);cv.setPointerCapture(ev.pointerId);
    if(i>0){drag={i};return}
    ut(t);if(y>22&&y<84){let s=F0(t),n=Be.indexOf(s),el=document.querySelector(`.seg[data-i="${n}"]`);el&&el.scrollIntoView({block:"nearest",behavior:"smooth"})}else drag={scrub:!0}};
  cv.onpointermove=ev=>{if(!Ue)return;let[t,y]=at(ev);
    if(!drag){cv.style.cursor=edge(t,y)>0?"ew-resize":"pointer";return}
    if(drag.scrub)return ut(t);
    let a=Be[drag.i-1],b=Be[drag.i],v=Math.max(a.start+.8,Math.min(b.end-.8,t));a.end=b.start=v;a.shots=b.shots=[];drag.moved=!0;ut(v)};
  cv.onpointerup=cv.onpointercancel=()=>{if(drag&&drag.moved){let keep=Re;Be=ro(Be.map(s=>s));Kt();ut(keep)}drag=null};
  let paint=()=>{
    requestAnimationFrame(paint);
    if(performance.now()-mkPainted<45)return;mkPainted=performance.now();
    if(!Ue||!Be.length||!box.isConnected){box.style.display="none";box.parentNode.classList.contains("wd-timeline")&&(box.parentNode.style.display="none");return}
    box.style.display="block";box.parentNode.classList.contains("wd-timeline")&&(box.parentNode.style.display="");
    let k=pps(),W=Math.ceil(Ue*k),d=Math.min(2,devicePixelRatio||1),
        sig=[Re.toFixed(2),Ue,W,d,!!Ze,JSON.stringify(Be.map(s=>[s.start,s.end,s.env,s.ar,s.en,s.act,s.shots&&s.shots.length,(s.props||[]).length,(s.fx||[]).length,s.card]))].join();
    if(sig===mkSig)return;mkSig=sig;
    if(cv.width!==Math.round(W*d)){cv.width=Math.round(W*d);cv.style.width=W+"px"}cv.height=128*d;
    let g=cv.getContext("2d");g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,128);
    g.font="11px system-ui";g.textBaseline="middle";g.fillStyle="#8d88a8";g.direction="ltr";g.textAlign="left";
    let step=k>60?1:k>25?2:5;for(let s=0;s<=Ue;s+=step){g.fillRect(s*k,16,1,5);g.fillText(`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`,s*k+3,11)}
    let cur=F0(Re),shot=0;
    Be.forEach((s,i)=>{let x=s.start*k,w=(Math.min(s.end,Ue)-s.start)*k;if(w<=0)return;
      let h=mkHue[s.env]??=(Object.keys(mkHue).length*67+255)%360;
      g.fillStyle=`hsl(${h} 45% ${s===cur?44:30}%)`;g.beginPath();g.roundRect(x+1,24,w-2,42,7);g.fill();
      g.save();g.beginPath();g.rect(x+6,24,w-12,42);g.clip();
      let txt=s.ar||s.en||"",rtl=/[\u0600-\u06FF]/.test(txt);g.direction=rtl?"rtl":"ltr";g.textAlign=rtl?"right":"left";
      g.fillStyle="#fff";g.font='600 12px "IBM Plex Sans Arabic",system-ui';g.fillText(txt,rtl?x+w-8:x+8,37);
      g.direction="ltr";g.textAlign="left";g.font="11px system-ui";g.fillStyle="rgba(255,255,255,.75)";
      let marks="◆".repeat((s.props||[]).length)+"✦".repeat((s.fx||[]).length)+(s.card?"▣":"");
      g.fillText(`${(s.end-s.start).toFixed(1)}s  ${marks}`,x+8,55);g.restore();
      /* one chip per camera angle */
      let n=mkCount(s);for(let j=0;j<n;j++,shot++){let a=j&&s.shots&&s.shots.length?s.shots[j-1].t:s.start+(s.end-s.start)*j/n,b=j<n-1?(s.shots&&s.shots.length?s.shots[j].t:s.start+(s.end-s.start)*(j+1)/n):s.end,
          size=s.story&&s.story.kind!=="man"?s.story.kind:["wide","medium","card","close","medium","card","wide","close"][shot%8],on=Re>=a&&Re<b;
        g.fillStyle=on?"#e8a21c":"#2a2545";g.beginPath();g.roundRect(a*k+1,70,(b-a)*k-2,14,4);g.fill();
        g.save();g.beginPath();g.rect(a*k+3,70,(b-a)*k-6,14);g.clip();g.fillStyle=on?"#14101f":"#b9b4d4";g.font="10px system-ui";g.fillText({wide:"▭ wide",medium:"◫ medium",close:"◉ close",card:"▢ card",thing:"◆ object",people:"● people",with:"◇ with object"}[size],a*k+5,77.5);g.restore()}
    });
    if(Ze){g.fillStyle="#6f67a8";for(let x=0;x<W;x+=3){let v=Math.min(1,Ze[Math.min(Ze.length-1,Math.floor(x/k*30))]||0);g.fillRect(x,106-v*17,2,Math.max(1,v*34))}}
    let px=Re*k;g.fillStyle="#fff";g.fillRect(px-1,0,2,128);g.beginPath();g.arc(px,5,5,0,7);g.fill();
    if(Ct&&(px<box.scrollLeft+40||px>box.scrollLeft+box.clientWidth-60))box.scrollLeft=px-box.clientWidth*.3
  };
  paint()
}
/* a paused frame shows the settled picture, not the middle of a transition */
function mkStill(){requestAnimationFrame(()=>{Ct||!Be.length||Yt(Re)})}
/* editor layout: upload, AI and subtitle style | preview | scenes, three cards of one height that scroll inside;
   the timeline is its own card across the width under them (on a narrow screen it follows the preview) */
function mkArrange(tl){
  let segs=pe("#segs"),cap=pe("#capset"),ai=pe("#ai");
  if(!segs||!cap||!ai)return pe("#play").parentNode.after(tl);
  let style=cap.closest(".card"),aiCard=ai.closest(".card"),css=document.createElement("style"),card=document.createElement("div");
  if(style!==aiCard){let h=pe("#hc");h.style.marginTop="16px";h.style.paddingTop="14px";h.style.borderTop="1px solid var(--ln)";aiCard.append(h,cap);style.remove()}
  card.className="card wd-timeline";card.style.display="none";card.appendChild(tl);
  let scenes=pe(".wd-scenes")||segs.closest(".card");scenes.parentElement.appendChild(card);
  const E="html body:not(.tplmode)";
  css.textContent=`.tplmode .wd-timeline{display:none!important}${E} .wd-track{display:none}
${E} .wd-timeline{min-width:0;box-sizing:border-box}
@media(max-width:900px){${E} .wd-timeline{order:-1}}
@media(min-width:901px){
${E} .wrap{grid-template-columns:minmax(0,4fr) minmax(0,5fr) minmax(0,4fr);align-items:start;--mkh:clamp(500px,calc(100dvh - 300px),860px)}
${E} .wd-inputs,${E} .wd-scenes,${E} .wd-preview{grid-row:1;box-sizing:border-box;height:var(--mkh);overflow:auto;scrollbar-width:thin}
${E} .wd-preview{grid-column:2}
${E} .wd-scenes{grid-column:3}
${E} .wd-timeline{grid-column:1/-1;grid-row:2}
${E} .wd-scenes .segs{max-height:none;grid-template-columns:minmax(0,1fr)}
${E} .wd-preview .stage{width:min(100%,360px,calc((var(--mkh) - 165px)*.5625))}
}`;
  document.head.appendChild(css)
}
