/* The Video Effects library (titles, hook text, comic captions, screens, transitions, looks) played over the
   cartoon: a different treatment on every beat. The effects themselves are copied from the Video Effects page. */
var mkNow=0,mkShotCv=null;
window.snapStage=function(a){mkShotCv||(mkShotCv=document.createElement("canvas"));let c=a.canvas;mkShotCv.width!==c.width&&(mkShotCv.width=c.width,mkShotCv.height=c.height);let q=mkShotCv.getContext("2d");q.clearRect(0,0,c.width,c.height);q.drawImage(c,0,0);return mkShotCv};
var mkFxMap=null;
var mkLib=id=>(mkFxMap||(mkFxMap=Object.fromEntries((window.__saFx||[]).map(f=>[f.id,f]))))[id];
/* the library's glass shatter plays on every fourth cut (k counts from 1); the engine's own transitions play on the rest */
var mkTrAt=k=>k%4===3?"tr-shatter":null,
    mkStyles=["hk-serif",null,"wd-torn","hk-stack",null,"wd-balloon","hk-wide","ui-lock","hk-hand",null,"wd-ransom","hk-mono","bh","hk-big",null,"wd-slice","ui-access"];
var mkFxSkip=o=>!o||o.quran||lt(o.act)||o.env==="bedroom";
/* which treatment this beat gets */
function mkPick(o){
  let i=Be.indexOf(o),words=String(o.ar||o.en||"").trim().split(/\s+/).filter(Boolean);
  if(i<0||!words.length||mkFxSkip(o)||o.end-o.start<1.4)return null;
  let all=words.join(" "),id=i?mkStyles[(i-1)%mkStyles.length]:"bh",num=all.match(/[0-9٠-٩]+\s*[%٪]?/);
  if(i){if(num)id="ui-gauge";else if(/نجاح|تنجح|فوز|انجاز|إنجاز/.test(all))id="ui-level";else if(/سفر|سافر|مطار|طيار|اجازة|إجازة/.test(all))id="wd-sunset"}
  if(!id)return null;
  if(id==="bh")id="bh-"+String([4,7,14,18][(i+words.length)%4]).padStart(2,"0");
  if(!mkLib(id))return null;
  let clean=words.map(w=>w.replace(/[.،,؛!؟?|]/g,"")).filter(Boolean),half=Math.ceil(Math.min(clean.length,8)/2),text;
  if(id.startsWith("hk-"))text=clean.join(" ");
  else if(id.startsWith("bh-")){/* every line of the title gets words, so none of its sample text shows */
    let n=mkLib(id).text.split("|").length;if(clean.length<n){id="hk-big";text=clean.join(" ")}
    else text=Array.from({length:n},(_,j)=>clean.slice(Math.round(j*Math.min(clean.length,9)/n),Math.round((j+1)*Math.min(clean.length,9)/n)).join(" ")).join("|")}
  else if(id==="ui-gauge")text=num[0]+"|"+clean.filter(w=>!num[0].includes(w)).slice(0,3).join(" ");
  else text=[clean.slice(0,half).join(" "),clean.slice(half,half*2).join(" ")].filter(Boolean).join("|");
  return{id,text,i}
}
/* while a title or hook is carrying the words, the normal captions stay out of its way */
function mkFxWords(o){return!!mkPick(o)}
function mkHead(c,o,W,H){
  let s=o.story;
  if(s&&(s.kind==="thing"||s.kind==="people")||!Ge||!Ge.bones.head||!Ge.obj.visible)return{x:W*.5,y:H*.46,r:W*.13};
  let p=new se.Vector3;Ge.bones.head.getWorldPosition(p);p.project(c.cam);
  return{x:Math.max(W*.2,Math.min(W*.8,(p.x+1)/2*W)),y:Math.max(H*.2,Math.min(H*.6,(1-p.y)/2*H)),r:W*.13}
}
function mkRun1(g,fx,env){
  for(let part of["bg","back","front"])if(fx[part]){g.save();try{fx[part](g,env)}catch(err){console.warn("fx",fx.id,err)}g.restore()}
  if(fx.post){g.save();try{fx.post(g,env)}catch(err){console.warn("fx",fx.id,err)}g.restore()}
}
function mkFx(g,W,H,o,e){
  if(!window.__saFx||!o||!Be.length)return;
  let i=Be.indexOf(o),pick=mkPick(o),r=e-o.start,d=o.end-o.start,head=mkHead(Ko(kt[o.env]?o.env:"stage"),o,W,H),
      still=g===oi&&!Ct,base={st:o.start,head,thumb:!1,cut:!1,opt:{}};
  if(pick){let fx=mkLib(pick.id),len=d-.05,t=still?Math.max(r,len*.6):r;
    if(t>=0&&t<len)mkRun1(g,fx,{...base,t,d:len,text:pick.text})}
  /* an old film or a newsprint look for stories about the past */
  if(!still&&/تاريخ|قديم|زمان|اجداد|أجداد/.test(o.ar||"")&&mkLib("lk-vhs"))mkRun1(g,mkLib("lk-vhs"),{...base,t:r,d,text:""});
  if(still)return;
  /* a library transition across every cut between beats */
  let next=Be[i+1],D=.7,cut=null;
  if(next&&o.end-e<D*.45)cut={k:i+1,t:D*.45-(o.end-e)};else if(i>0&&r<D*.55)cut={k:i,t:D*.45+r};
  if(cut){let b=Be[cut.k],a=Be[cut.k-1];if(mkFxSkip(a)||mkFxSkip(b))return;
    let fx=mkTrAt(cut.k)&&mkLib(mkTrAt(cut.k));if(fx)mkRun1(g,fx,{...base,st:b.start-D*.45,t:cut.t,d:D,text:""})}
}
/* the engine's own blur transitions stand down where a library transition plays */
function mkNearCut(){return!!window.__saFx&&Be.some((s,i)=>i&&mkTrAt(i)&&Math.abs(s.start-mkNow)<.45&&!mkFxSkip(s)&&!mkFxSkip(Be[i-1]))}
/* titles sound like titles: a pop when one lands, a swoosh into the next beat */
function mkFxCues(out){Be.forEach((o,i)=>{if(mkPick(o))out.push({t:o.start+.2,k:"pop"});if(i&&!mkFxSkip(o))out.push({t:o.start-.2,k:"whoosh"})});return out}
