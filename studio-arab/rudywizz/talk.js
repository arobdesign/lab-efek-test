// Rudywizz Motion inside Talk to cartoon: when a sentence is about something one of these animations
// can show (a place, a number, history, a chat, a strong phrase), that moment of the video uses it.
// Runs in the Talk to cartoon document, after the Motion slides script, and wraps its hooks.
;(()=>{
 const $=s=>document.querySelector(s)
 const segs=$('#segs')
 if(!segs||!window.__rwBase||window.__rw)return
 const make=(tag,attrs={},...kids)=>{const e=Object.assign(document.createElement(tag),attrs);e.append(...kids);return e}
 const en=()=>$('#wdLang')?.value==='en'
 const AR=/[\u0600-\u06ff]/

 // id: [Arabic name, English name, what it is for (told to the AI)]
 const GROUPS=[
  ['النص المتحرك','Kinetic typography',{
   'word-stack':['كلمات متراصة','word stack','a punchy short slogan'],
   'glitch-title':['عنوان مشوّش','glitch title','technology, a problem, a shock'],
   'scramble':['فك الشفرة','decoder','a secret or discovery'],
   'ticker-rows':['أشرطة متحركة','ticker rows','an announcement, something new'],
   'typewriter':['آلة كاتبة','typewriter','writing, a note, a definition'],
   'highlight-quote':['اقتباس مظلل','highlight quote','a quote or wisdom (never Quran)'],
   'beat-cut':['قطع إيقاعي','beat cut','a fast list of actions'],
   'lyric-video':['سطور متتابعة','line by line','poetry or a rhythmic sentence'],
   'murmuration':['سرب طيور','murmuration','unity, people together, birds'],
   'neon-sign':['لافتة نيون','neon sign','night, shops, city life'],
   'inflate':['حروف منفوخة','balloon letters','joy, celebration, children'],
   'halftone-press':['طباعة','print press','news, media, printing'],
   'vhs-memory':['ذكرى قديمة','old memory','a personal memory or childhood'],
   'pixel-quest':['لعبة','game level','games, challenges, levels'],
   'signal-tune':['بث تلفزيوني','TV signal','TV, broadcasting, live']}],
  ['ثلاثي الأبعاد','3D',{
   'extrude-3d':['عنوان مجسّم','3D title','the big headline idea'],
   'cube-spin':['مكعب','spinning cube','up to four steps or pillars, as lines'],
   'particle-sphere':['جسيمات','particles','ideas, science, the universe'],
   'text-tunnel':['نفق','tunnel','going deep into a subject'],
   'retro-grid':['أفق رقمي','retro horizon','a journey into the future, night drive'],
   'card-carousel':['بطاقات دوارة','card carousel','three to six items, as lines']}],
  ['التواصل والبث','Social and broadcast',{
   'lower-third':['شريط الاسم','name bar over the scene','a person is introduced: name / role'],
   'chat-story':['محادثة','chat','a dialogue or messages; data = messages separated by |, mine start with >'],
   'bar-chart':['رسم بالأعمدة','bar chart','comparing numbers; data = label=value;label=value'],
   'countdown':['عد تنازلي','countdown','something about to start, a deadline'],
   'cta-follow':['زر المتابعة','follow button','asking viewers to follow or subscribe'],
   'odometer':['عداد','number counter','one important number; text = the number in Western digits then what it counts'],
   'receipt':['فاتورة','receipt','shopping or costs; data = item=price;item=price'],
   'orbit-ring':['حلقة دوارة','orbit ring','a cycle, something that goes on']}],
  ['الخرائط والتاريخ وصورك','Maps, history and your images',{
   'map-route':['خريطة ورحلة','map route','real places or travel; data = name,lat,lon;name,lat,lon with the name in the spoken language'],
   'history-title':['عنوان تاريخي','history title','a dated historical event; text = year / title / short line'],
   'parchment-letter':['رسالة قديمة','old letter','an old letter, will or message from the past']}]]
 const ALL=Object.assign({},...GROUPS.map(g=>g[2]))
 const OVER=['lower-third']

 const clean=v=>String(v||'').trim()
 const pairs=d=>clean(d).split(/[;\n]/).map(x=>x.split('=')).filter(x=>x.length===2&&x[0].trim()).map(([k,v])=>[k.trim(),v.trim()])
 const places=d=>clean(d).split(/[;\n]/).map(x=>{const p=x.split(/[,،]/).map(y=>y.trim());const lat=+p.at(-2),lon=+p.at(-1);return p.length>2&&Math.abs(lat)<=90&&Math.abs(lon)<=180?{name:p.slice(0,-2).join('، '),lat,lon}:null}).filter(Boolean)

 // The style and its settings for one shot. Every built-in sample text is replaced or emptied.
 function spec(s){
  const id=s.anim,text=clean(s.animText)||clean(s.ar||s.en).split(/\s+/).slice(0,6).join(' '),data=clean(s.animData)
  const fallback={style:'word-stack',params:{text,kicker:''}}
  const p={text}
  if(id==='image')return s.animImage?{style:'image',look:s.animLook||'engrave',params:{image:s.animImage}}:null
  if(!ALL[id])return null
  if(id==='glitch-title')p.subtitle=''
  if(id==='highlight-quote')p.author=''
  if(id==='lyric-video')p.credit=''
  if(id==='pixel-quest')p.subtitle=''
  if(id==='signal-tune')Object.assign(p,{station:'',channel:'07'})
  if(id==='vhs-memory')Object.assign(p,{date:'',clock:''})
  if(id==='halftone-press')p.caption=''
  if(id==='scramble')p.hud=false
  if(id==='typewriter')p.title=''
  if(id==='word-stack')p.kicker=''
  if(id==='parchment-letter')Object.assign(p,{place:'',signature:'',seal:'✦'})
  if(id==='lower-third')p.alpha=true
  if(id==='cta-follow')Object.assign(p,{text:text.split(' / ')[0]+' / متابعة / ',done:'تمت المتابعة'})
  if(id==='chat-story'){const m=data.split('|').map(clean).filter(Boolean);if(!m.length)return fallback;Object.assign(p,{text:m.join(' / '),name:'ص',time:'',seen:'',arabic:AR.test(data)})}
  if(id==='bar-chart'){const items=pairs(data).map(([k,v])=>[k,parseFloat(v)]).filter(x=>isFinite(x[1]));if(items.length<2)return fallback;Object.assign(p,{items,note:'',source:'',unit:''})}
  if(id==='odometer'&&!/\d/.test(text))return fallback
  if(id==='receipt')Object.assign(p,{header:text,items:pairs(data),total:' ',date:'',footer:''})
  if(id==='map-route'){const route=places(data);if(!route.length)return fallback;p.route=route}
  return {style:id,params:p}
 }

 // Shots: neighbouring pieces with the same animation and words stay on one shot.
 function shots(list){
  const out=[]
  for(const s of list){
   if(s.quran||!s.anim||s.anim==='none')continue
   const prev=out.at(-1)
   if(prev&&prev.anim===s.anim&&Math.abs(prev.end-s.start)<.05&&clean(prev.seg.animText)===clean(s.animText)){prev.end=s.end;continue}
   out.push({start:s.start,end:s.end,anim:s.anim,seg:s})
  }
  for(const sh of out){
   const sp=spec(sh.seg);if(!sp){sh.skip=true;continue}
   const len=Math.max(.5,sh.end-sh.start)
   sp.params.duration=Math.max(len,5)
   sh.spec=sp;sh.speed=Math.min(2,sp.params.duration/len);sh.key=JSON.stringify(sp)
  }
  return out.filter(s=>!s.skip)
 }

 let engine=null,loading=null,busy=null
 const ready=new Set(),failed=new Set()
 function load(){
  return loading??=(async()=>{
   const frame=make('iframe',{title:'Rudywizz Motion',tabIndex:-1})
   frame.setAttribute('aria-hidden','true')
   frame.style.cssText='position:fixed;left:-10000px;top:0;width:360px;height:640px;border:0;visibility:hidden'
   const loaded=new Promise((ok,fail)=>{frame.onload=()=>ok();setTimeout(()=>fail(new Error('timeout')),45000)})
   frame.srcdoc=`<!doctype html><meta charset="utf-8"><body><script type="module" src="${window.__rwBase}host.js"><\/script>`
   document.body.append(frame);await loaded
   if(!frame.contentWindow.rw){frame.remove();throw new Error('engine did not start')}
   engine=frame.contentWindow.rw
  })().catch(e=>{loading=null;console.warn('rudywizz',e);throw e})
 }
 const list=()=>window.WADH?.SEGS||[]
 const redraw=()=>{const s=$('#seek');if(s&&list().length&&$('#play').textContent==='▶')s.dispatchEvent(new Event('input'))}
 async function prepareAll(){
  while(busy)await busy
  const todo=shots(list()).filter(s=>!ready.has(s.key)&&!failed.has(s.key))
  if(!todo.length)return
  busy=(async()=>{
   await load()
   for(const s of todo){
    try{await engine.prepare(s.key,s.spec,1080,1920);ready.add(s.key)}
    catch(e){failed.add(s.key);console.warn('rudywizz',s.anim,e)}
   }
   const now=shots(list()).map(s=>s.key);engine.keep(now)
   for(const k of ready)if(!now.includes(k))ready.delete(k)
  })()
  try{await busy}catch{}finally{busy=null}
  redraw()
 }

 // Draw the shot at time t over the whole canvas. False = nothing of ours here.
 function paint(segList,t,ctx,over){
  const shot=shots(segList).find(s=>t>=s.start&&t<s.end)
  if(!shot||OVER.includes(shot.anim)!==over)return false
  if(!ready.has(shot.key)){if(!failed.has(shot.key))prepareAll();return false}
  const img=engine.draw(shot.key,(t-shot.start)*shot.speed);if(!img)return false
  const c=ctx.canvas,k=Math.max(c.width/img.width,c.height/img.height)
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.filter='none';ctx.shadowColor='transparent'
  ctx.drawImage(img,(c.width-img.width*k)/2,(c.height-img.height*k)/2,img.width*k,img.height*k)
  ctx.restore()
  return true
 }
 const slide=window.__slide,slideReady=window.__slideReady,schema=window.__slideSchema,hint=window.__slideHint||''
 window.__slide=(l,t,ctx)=>paint(l,t,ctx,false)||!!slide?.(l,t,ctx)
 window.__rwOver=(l,t,ctx)=>{paint(l,t,ctx,true)}
 window.__slideReady=async()=>{await slideReady?.();await prepareAll()}
 window.__slideSchema=sc=>{
  schema?.(sc)
  const p=sc.properties.segments.items.properties
  p.anim={type:'STRING'};p.animText={type:'STRING'};p.animData={type:'STRING'}
 }
 window.__slideHint=hint+`
ANIMATION LIBRARY: a sentence can also be shown with one of these full-screen animations. For every segment set anim to an id below, or none. Use one only when what is said truly relates to it; otherwise none. When anim is not none, set slide to none. The first segment and anything from the Quran or prayer are always none. At most a third of the segments, never two in a row.
${GROUPS.map(g=>g[1]+': '+Object.entries(g[2]).map(([id,v])=>id+' ('+v[2]+')').join('; ')).join('\n')}
animText: the few words to show, in the spoken language, taken from the sentence (use " / " between lines). animData: only where described above, otherwise empty. Use only numbers, names, prices and places that are actually said; invent nothing. Coordinates must be the real ones of the named place.`

 // On every scene: pick or change the animation, its words, or show your own picture.
 document.head.append(make('style',{textContent:`.seg select.rw-pick,.seg input.rw-text{width:100%;margin-top:6px}.seg input.rw-text{border:1px solid var(--ln);background:var(--pn);color:var(--tx);border-radius:10px;padding:7px 10px;font:inherit;font-size:13px}`}))
 const seekTo=s=>window.WADH.seek(s.start+.6*(s.end-s.start))
 async function show(s){await prepareAll();seekTo(s)}
 const pickImage=()=>new Promise(ok=>{
  const f=make('input',{type:'file',accept:'image/*'})
  f.onchange=async()=>{
   const file=f.files[0];if(!file)return ok(null)
   const bmp=await createImageBitmap(file),k=Math.min(1,1920/Math.max(bmp.width,bmp.height))
   const c=make('canvas',{width:Math.round(bmp.width*k),height:Math.round(bmp.height*k)});c.getContext('2d').drawImage(bmp,0,0,c.width,c.height)
   ok(c.toDataURL('image/jpeg',.9))
  }
  f.oncancel=()=>ok(null);f.click()
 })
 const LOOKS={engrave:['نقش','engraving'],sketch:['رسم','sketch'],oldphoto:['صورة قديمة','old photo'],none:['كما هي','as it is']}
 function decorate(){
  for(const row of segs.querySelectorAll('.seg')){
   if(row.querySelector('.rw-pick'))continue
   const s=list()[+row.dataset.i];if(!s)continue
   const T=(a,b)=>en()?b:a
   const pick=make('select',{className:'rw-pick'}),words=make('input',{className:'rw-text',value:s.animText||''})
   pick.setAttribute('aria-label',T('حركة','Animation'))
   pick.add(new Option(T('بدون حركة إضافية','No extra animation'),'none'))
   for(const [ar,english,items] of GROUPS){
    const g=make('optgroup',{label:T(ar,english)})
    for(const [id,v] of Object.entries(items))g.append(new Option('🎬 '+T(v[0],v[1]),id))
    if(english.startsWith('Maps'))for(const [look,v] of Object.entries(LOOKS))g.append(new Option('🖼️ '+T('صورتك: '+v[0],'Your image: '+v[1]),'image:'+look))
    pick.append(g)
   }
   pick.value=s.anim==='image'?'image:'+s.animLook:ALL[s.anim]?s.anim:'none'
   words.placeholder=T('الكلمات على الشاشة','Words on screen')
   words.hidden=!ALL[s.anim]
   pick.onclick=words.onclick=e=>e.stopPropagation()
   words.onkeydown=e=>e.stopPropagation()
   words.onchange=()=>{s.animText=words.value;show(s)}
   pick.onchange=async()=>{
    let v=pick.value
    if(v.startsWith('image:')){
     const img=s.animImage||await pickImage()
     if(!img){pick.value='none';v='none'}else{s.animImage=img;s.animLook=v.slice(6);v='image'}
    }
    s.anim=v;words.hidden=!ALL[v]
    if(v!=='none'){s.quran=false;s.slide='none';const m=row.querySelector('.slide-pick');if(m)m.value='none'}
    show(s)
   }
   row.lastElementChild.append(pick,words)
  }
  if(shots(list()).length)prepareAll()
 }
 new MutationObserver(decorate).observe(segs,{childList:true})
 addEventListener('message',e=>{if(e.data?.type==='fx-lang')setTimeout(()=>{for(const x of segs.querySelectorAll('.rw-pick,.rw-text'))x.remove();decorate()})})
 window.__rw={shots,spec}
 decorate()
})()
