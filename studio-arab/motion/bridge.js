// Motion slides inside the cartoon video. The analyse step marks some sentences as motion slides; those frames are
// drawn by the Motion engine (a hidden frame) into the same canvas, so preview and export are one video.
// Runs in the Talk to cartoon document.
;(()=>{
 const $=s=>document.querySelector(s)
 const segs=$('#segs'),card=$('#ai')?.closest('.card')
 if(!segs||!card||window.__slide)return
 const make=(tag,attrs={},...kids)=>{const e=Object.assign(document.createElement(tag),attrs);e.append(...kids);return e}
 const lang=()=>$('#wdLang')?.value==='en'?'en':'ar'
 const tr=(ar,en)=>lang()==='en'?en:ar
 const names=window.__slideNames
 const palettes={grafit:['جرافيت','Graphite','#C6FF3D'],krem:['كريمي','Cream','#FF5A1F'],tinta:['حبر','Ink','#4D5BFF'],pasir:['رمل','Sand','#E8C27A']}
 let theme='grafit',engine=null,loading=null,key='',shots=[]

 // What the AI is told and what it may answer.
 window.__slideSchema=schema=>{
  const p=schema.properties.segments.items.properties
  p.slide={type:'STRING'} // no enum: keeps the answer schema small; unknown values count as none
  p.label={type:'STRING'}
 }
 window.__slideHint=`
MOTION SLIDES: the finished video mixes the character's scenes with full-screen motion-graphic slides (big animated words and one object, no character). For every segment also set slide. Choose a slide object when the sentence is mainly about a thing, a number, a list, a tool, an idea or a conclusion: ${Object.keys(names).join(', ')}, or fallback (words and icon, for abstract ideas). Use none when the sentence is about people, what someone does or feels, a story, prayer or the Quran. The first segment is always none. Aim for a third to a half of the segments as slides when the words allow it, never more than two slides in a row. label: a very short title for the slide in the spoken language, or an empty string. Invent no facts.`

 const isSlide=s=>s&&!s.quran&&s.slide&&s.slide!=='none'&&(s.slide==='fallback'||s.slide in names)

 function load(){
  return loading??=(async()=>{
   const frame=make('iframe',{title:'Motion',tabIndex:-1})
   frame.setAttribute('aria-hidden','true')
   frame.style.cssText='position:fixed;left:-10000px;top:0;width:360px;height:640px;border:0;visibility:hidden'
   const html=await window.__motionHTML()
   const loaded=new Promise(ok=>frame.onload=ok)
   frame.srcdoc=html;document.body.append(frame);await loaded
   await frame.contentWindow.ready
   engine=frame.contentWindow;key=''
   redraw()
  })().catch(e=>{loading=null;console.warn('motion slides',e)})
 }
 const wanted=()=>(window.WADH?.SEGS||[]).some(isSlide)
 window.__slideReady=async()=>{if(wanted())await load()}
 const redraw=()=>{const s=$('#seek');if(s&&window.WADH?.SEGS.length&&$('#play').textContent==='▶')s.dispatchEvent(new Event('input'))}

 // One plan covering the whole clip, so the engine shares the clip's clock. Only slide entries are ever drawn.
 function plan(list){
  const next=list.map(s=>[s.start,s.end,s.slide,s.ar,s.label,s.quran]).join('|')+theme
  if(next===key)return
  const out=[];shots=[]
  for(const s of list){
   const slide=isSlide(s)?s.slide:null,prev=shots.at(-1)
   const ar=String(s.ar||s.en||'…').trim().replace(/\s+/g,' ').slice(0,180)||'…'
   // Neighbouring pieces of one sentence with the same object stay on one slide.
   if(slide&&prev?.slide===slide&&(out.at(-1).ar+' '+ar).length<=60){prev.end=out.at(-1).end=s.end;out.at(-1).ar+=' '+ar;out.at(-1).key=out.at(-1).ar.split(' ').length-1;continue}
   if(s.end-(out.at(-1)?.end??0)<1/30)continue
   const n=out.length
   shots.push({start:prev?.end??0,end:s.end,slide})
   out.push({end:s.end,ar,key:ar.split(' ').length-1,object:slide||'fallback',label:s.label||'',theme,
    action:['pulse','swing','bounce'][n%3],transition:['zoom','slide','lift','tilt','drop','spin'][n%6]})
  }
  if(!out.length)return
  engine.setPlan(out);key=next
 }

 // Called for every frame. True = this moment is a slide and it is already drawn.
 window.__slide=(list,t,ctx)=>{
  if(!list.length||!list.some(isSlide))return false
  if(!engine){load();return false}
  plan(list)
  const shot=shots.find(s=>t<s.end)||shots.at(-1)
  if(!shot?.slide)return false
  engine.render(t)
  const c=ctx.canvas,w=c.width,h=c.height
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.filter='none';ctx.shadowColor='transparent'
  ctx.drawImage(engine.document.querySelector('canvas'),0,0,w,h)
  // slanted panel over the cuts, so slide and scene join
  const panel=(x0,x1)=>{const k=w/1080;ctx.fillStyle=palettes[theme][2];ctx.beginPath();ctx.moveTo(x0*k,0);ctx.lineTo(x1*k,0);ctx.lineTo((x1-380)*k,h);ctx.lineTo((x0-380)*k,h);ctx.fill()}
  const i=shots.indexOf(shot),since=t-shot.start,left=shot.end-t
  if(i>0&&since<.3)panel((1-(1-since/.3)**3)*1500,1500)
  if(shots[i+1]&&left<.16)panel(0,(1-left/.16)**2*1500)
  ctx.restore()
  return true
 }

 // Controls: slide colour for the video, and on every scene a choice between cartoon and a slide.
 document.head.append(make('style',{textContent:`
 #slideColours{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
 #slideColours button{border:1px solid var(--ln);background:var(--pn);color:var(--tx);border-radius:999px;padding:7px 12px;font:inherit;font-size:13px;cursor:pointer}
 #slideColours button[aria-pressed=true]{border-color:var(--ac);box-shadow:0 0 0 1px var(--ac)}
 .seg select.slide-pick{width:100%;margin-top:6px}
 `}))
 const title=make('div',{className:'mu',style:'margin-top:14px'}),colours=make('div',{id:'slideColours'})
 card.append(title,colours)
 for(const id of Object.keys(palettes)){
  const b=make('button',{type:'button'});b.dataset.theme=id
  b.onclick=()=>{theme=id;labels();redraw()}
  colours.append(b)
 }
 function labels(){
  title.textContent=tr('ألوان شرائح الموشن','Motion slide colours')
  for(const b of colours.children){b.textContent=palettes[b.dataset.theme][lang()==='en'?1:0];b.setAttribute('aria-pressed',b.dataset.theme===theme)}
 }
 function decorate(){
  for(const row of segs.querySelectorAll('.seg')){
   if(row.querySelector('.slide-pick'))continue
   const s=window.WADH.SEGS[+row.dataset.i];if(!s)continue
   const pick=make('select',{className:'slide-pick'})
   pick.setAttribute('aria-label',tr('شريحة موشن','Motion slide'))
   pick.add(new Option(tr('🎨 مشهد كرتون','🎨 Cartoon scene'),'none'))
   for(const [id,ar] of [...Object.entries(names),['fallback','نص وأيقونة']])
    pick.add(new Option('✨ '+tr('موشن: '+ar,'Motion: '+(id==='fallback'?'words and icon':id.replace(/-/g,' '))),id))
   pick.value=isSlide(s)?s.slide:'none'
   pick.onclick=e=>e.stopPropagation()
   pick.onchange=async()=>{s.slide=pick.value;if(s.slide!=='none'){s.quran=false;await load()}window.WADH.seek(s.start+.7*(s.end-s.start))}
   row.lastElementChild.append(pick)
  }
  if(wanted())load()
 }
 new MutationObserver(decorate).observe(segs,{childList:true})
 addEventListener('message',e=>{if(e.data?.type==='fx-lang')setTimeout(labels)})
 $('#wdLang')?.addEventListener('change',()=>setTimeout(labels))
 labels();decorate()
})()
