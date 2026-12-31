// Motion is a style inside Talk to cartoon: same upload, analyse button, preview, scene list and export.
// The drawing engine runs in a frame laid over the preview; this file only drives it. Runs in the Talk to cartoon document.
;(()=>{
 const $=s=>document.querySelector(s)
 const inputs=$('.wd-inputs'),stage=$('.wd-preview-well .stage'),scenes=$('.wd-scenes'),exp=$('#exp'),ai=$('#ai')
 if(!inputs||!stage||!scenes||!exp||!ai||$('#motionSeg'))return
 const make=(tag,attrs={},...kids)=>{const e=Object.assign(document.createElement(tag),attrs);e.append(...kids);return e}
 let lang='ar',on=false,api=null,loading=null,file=null,motionFile=null,cartoonFile=null,busy=false,raf=0
 const tr=(ar,en)=>lang==='en'?en:ar

 document.head.append(make('style',{textContent:`
 #motionSeg{display:flex;gap:4px;padding:4px;border:1px solid var(--ln);background:var(--pn);border-radius:999px;margin:0 0 12px}
 #motionSeg button{flex:1;border:0;border-radius:999px;background:transparent;color:var(--mu);padding:9px 6px;font:700 13px inherit;cursor:pointer}
 #motionSeg button[aria-pressed=true]{background:var(--ac);color:#002b3d}
 #motionFrame{position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:inherit;pointer-events:none}
 .wd-preview-well .stage{position:relative}
 body:not(.motion-on) .motion-only{display:none!important}
 #motionAI{display:flex;justify-content:center;align-items:center}
 .motion-on #out{visibility:hidden}
 .motion-on #exp,.motion-on #ai,.motion-on #split,.motion-on #aiNote,.motion-on #kota,.motion-on #hc,.motion-on #capset,.motion-on #aierr,.motion-on #aibar,
 .motion-on #play,.motion-on #seek,.motion-on #tm,.motion-on #finfo,.motion-on #finfo~div,.motion-on #segs,.motion-on .wd-track,.motion-on .wd-timeline{display:none!important}
 #motionAI{width:100%;min-height:54px;font-size:17px;font-weight:700}
 #motionPalette{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
 #motionPalette button{border:1px solid var(--ln);background:var(--pn);color:var(--tx);border-radius:999px;padding:7px 12px;font:inherit;font-size:13px;cursor:pointer}
 #motionPalette button[aria-pressed=true]{border-color:var(--ac);box-shadow:0 0 0 1px var(--ac)}
 #motionStatus{margin-top:10px;font-size:13px;color:var(--mu);min-height:18px}
 #motionSeek{flex:1;min-width:0}
 .mrow{border:1px solid var(--ln);border-radius:14px;padding:10px;margin-bottom:8px;display:grid;grid-template-columns:1fr 1fr;gap:6px}
 .mrow>button,.mrow>.wide{grid-column:1/-1}
 .mrow label{display:grid;gap:2px;font-size:12px;color:var(--mu);min-width:0}
 .mrow :is(input,select){width:100%;min-width:0;box-sizing:border-box;background:var(--pn);color:var(--tx);border:1px solid var(--ln);border-radius:8px;padding:6px;font:inherit;font-size:13px}
 .mrow>button{justify-self:start;background:none;border:0;color:var(--ac);cursor:pointer;font:inherit;padding:0}
 `}))

 const cartoonBtn=make('button',{type:'button',id:'styleCartoon'}),motionBtn=make('button',{type:'button',id:'motionChoice'})
 const seg=make('div',{id:'motionSeg'},cartoonBtn,motionBtn)
 $('.wd-input-title').after(seg)
 const info=make('div',{className:'mu motion-only',id:'motionInfo'});$('#drop').after(info)
 const aiBtn=make('button',{type:'button',className:'btn pri motion-only',id:'motionAI'})
 const colourTitle=make('div',{className:'mu motion-only',style:'margin-top:14px'}),palette=make('div',{className:'motion-only',id:'motionPalette'})
 const status=make('div',{className:'motion-only',id:'motionStatus'})
 ai.closest('.card').append(aiBtn,colourTitle,palette,status)
 const playBtn=make('button',{type:'button',className:'btn motion-only',id:'motionPlay',textContent:'▶'})
 const seek=make('input',{type:'range',className:'motion-only',id:'motionSeek',min:0,max:1000,value:0})
 const time=make('span',{className:'mu motion-only',id:'motionTime',dir:'ltr'})
 $('#play').parentNode.append(playBtn,seek,time)
 const list=make('div',{className:'motion-only',id:'motionRows'});scenes.append(list)
 const save=make('button',{type:'button',className:exp.className+' motion-only',id:'motionExp'});exp.after(save)
 const palettes={grafit:['جرافيت','Graphite'],krem:['كريمي','Cream'],tinta:['حبر','Ink'],pasir:['رمل','Sand']}

 function engine(){
  if(loading)return loading
  loading=(async()=>{
   const frame=make('iframe',{id:'motionFrame',className:'motion-only',title:'Motion',allow:'autoplay'})
   const query='<script>window.__motionQuery="?embedded=1&lang='+lang+'"<\/script><style>body{display:block!important;padding:0!important;min-height:0!important;height:100dvh;overflow:hidden}main{position:static!important;width:100%!important;height:100%}main canvas{width:100%;height:100%;border:0!important;border-radius:0!important}footer,section{display:none!important}</style>'
   const html=(await window.__motionHTML()).replace('</style>\n<main>',()=>'</style>'+query+'\n<main>')
   const loaded=new Promise(ok=>frame.onload=ok)
   frame.srcdoc=html;stage.append(frame);await loaded
   const w=frame.contentWindow
   await w.ready
   w.motionHost={save:saveFile}
   api=w.motionAPI
   new w.MutationObserver(()=>status.textContent=w.document.getElementById('status').textContent).observe(w.document.getElementById('status'),{childList:true,characterData:true,subtree:true})
   return api
  })().catch(e=>{loading=null;$('#motionFrame')?.remove();status.textContent=String(e?.message||e);throw e})
  return loading
 }
 // Downloads go through the studio page, the same way the cartoon export does (Canvas blocks them here).
 function saveFile(blob,name){
  if(parent!==window)parent.postMessage({type:'fx-save',data:blob,filename:name},'*')
  else make('a',{href:URL.createObjectURL(blob),download:name}).click()
 }

 function refresh(){
  const ready=!!api&&!busy
  aiBtn.disabled=!ready||!api.hasVoice
  save.disabled=!ready||!api.analysed
  playBtn.disabled=seek.disabled=!ready
  cartoonBtn.disabled=motionBtn.disabled=busy
  list.inert=palette.inert=busy
 }
 function select(value,pairs,change){
  const s=make('select',{dir:'auto'})
  for(const [v,name] of pairs)s.add(new Option(name,v))
  s.value=value;s.onchange=()=>change(s.value);return s
 }
 function run(fn){try{status.textContent='';fn()}catch(e){status.textContent=String(e?.message||e)}render()}
 function render(){
  list.replaceChildren()
  if(!api||!api.analysed){list.append(make('div',{className:'mu',textContent:tr('ارفع مقطعاً ثم اضغط «حلّل بالذكاء» لتظهر المشاهد','Upload a clip, then press Analyse to see the scenes')}));return refresh()}
  const plan=api.plan
  plan.forEach((s,i)=>{
   const jump=make('button',{type:'button',dir:'ltr',textContent:'▶ '+s.start.toFixed(1)+' – '+s.end.toFixed(1),onclick:()=>{api.seek(s.start+.3*(s.end-s.start));tick()}})
   const field=(ar,en,control,wide)=>make('label',{className:wide?'wide':''},tr(ar,en),control)
   const set=(key,value)=>run(()=>{api.update(i,key,value);api.seek(s.start+.7*(s.end-s.start))})
   const text=(key,value)=>make('input',{dir:'auto',value:value||'',onchange:e=>set(key,e.target.value)})
   list.append(make('div',{className:'mrow'},jump,
    field('النص','Text',text('ar',s.ar),true),
    field('العنصر','Object',select(s.object,api.options('object',lang),v=>set('object',v))),
    field('الانتقال','Transition',select(s.transition,api.options('transition',lang),v=>set('transition',v))),
    field('كلمة بارزة','Focus word',select(s.key,s.ar.split(' ').map((w,n)=>[n,w]),v=>set('key',+v))),
    field('العنوان','Label',text('label',s.label))))
  })
  for(const b of palette.children)b.setAttribute('aria-pressed',plan.every(s=>s.theme===b.dataset.theme))
  refresh()
 }
 for(const id of Object.keys(palettes)){
  const b=make('button',{type:'button'});b.dataset.theme=id
  b.onclick=async()=>{await engine();run(()=>api.theme(id))}
  palette.append(b)
 }
 function labels(){
  lang=$('#wdLang')?.value==='en'?'en':'ar'
  cartoonBtn.textContent=tr('🎨 كرتون','🎨 Cartoon');motionBtn.textContent=tr('✨ موشن','✨ Motion')
  aiBtn.textContent=tr('✨ حلّل بالذكاء','✨ Analyse with AI')
  colourTitle.textContent=tr('الألوان','Colours')
  save.textContent=tr('تصدير الفيديو','Export video')
  for(const b of palette.children)b.textContent=palettes[b.dataset.theme][lang==='en'?1:0]
  if(!motionFile)info.textContent=''
  cartoonBtn.setAttribute('aria-pressed',!on);motionBtn.setAttribute('aria-pressed',on)
  if(api){api.language(lang);render()}
 }

 function tick(){
  if(!api)return
  seek.value=Math.round(api.time/api.duration*1000)||0
  time.textContent=api.time.toFixed(1)+' / '+api.duration.toFixed(1)
  playBtn.textContent=api.playing?'❚❚':'▶'
 }
 function loop(){if(!on)return;tick();raf=requestAnimationFrame(loop)}
 playBtn.onclick=()=>api&&api.toggle()
 seek.oninput=()=>api&&api.seek(seek.value/1000*api.duration)

 async function give(f){
  if(!api||f===motionFile)return
  info.textContent=tr('جارٍ قراءة الصوت…','Reading the audio…')
  try{const seconds=await api.load(f);motionFile=f;info.textContent=f.name+' · '+seconds.toFixed(1)+'s'}
  catch(e){motionFile=null;info.textContent=tr('تعذر قراءة الصوت من هذا الملف','Could not read audio from this file')}
  render()
 }
 async function show(motion){
  if(busy||motion===on)return
  on=motion
  document.body.classList.toggle('motion-on',on)
  labels()
  if(on){
   window.WADH?.stop()
   try{await engine()}catch{return}
   if(file)await give(file)
   render();cancelAnimationFrame(raf);loop()
  }else{
   api?.pause();cancelAnimationFrame(raf)
   if(file&&file!==cartoonFile){cartoonFile=file;window.WADH?.loadFile(file)}
  }
 }
 cartoonBtn.onclick=()=>show(false);motionBtn.onclick=()=>show(true)

 // One upload for both styles. In Motion the file goes to the Motion engine, not to the cartoon.
 const take=(e,f)=>{
  if(!f)return
  file=f
  if(!on){cartoonFile=f;return}
  e.preventDefault();e.stopImmediatePropagation()
  if(busy)return
  engine().then(()=>give(f))
 }
 addEventListener('change',e=>{if(e.target.id==='file'){take(e,e.target.files[0]);if(on)e.target.value=''}},true)
 addEventListener('drop',e=>{if(e.target.closest?.('#drop'))take(e,e.dataTransfer?.files[0])},true)

 async function work(fn){
  busy=true;refresh()
  try{await fn()}catch(e){status.textContent=String(e?.message||e)}
  busy=false;render()
 }
 aiBtn.onclick=()=>work(async()=>{status.textContent=tr('جارٍ التحليل…','Analysing…');await api.analyse();status.textContent=tr('جاهز ✓','Ready ✓')})
 save.onclick=()=>work(async()=>{await api.export()})

 // The engine asks for the AI through this page; pass it on to the studio and bring the answer back.
 const pending=new Set()
 addEventListener('message',e=>{
  const d=e.data,frame=$('#motionFrame')
  if(e.source===parent){
   if(d?.type==='fx-lang')setTimeout(labels)
   if(d?.type==='tpl-view'&&d.on)show(false)
   if(d?.type==='fx-asr-res'&&pending.delete(d.id))frame?.contentWindow.postMessage(d,'*')
  }else if(frame&&e.source===frame.contentWindow&&d?.type==='fx-asr'&&typeof d.id==='string'&&d.id.startsWith('motion-')){
   pending.add(d.id);parent.postMessage(d,'*')
  }
 })
 $('#wdLang')?.addEventListener('change',()=>setTimeout(labels))
 labels()
})()
