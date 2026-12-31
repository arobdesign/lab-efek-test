function wav16k() {
  const sr = 16000, n = Math.floor(voice.duration * sr), src = voice.getChannelData(0), s2 = voice.numberOfChannels > 1 ? voice.getChannelData(1) : null, r = voice.sampleRate / sr;
  const buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf); const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) { const j = Math.floor(i * r); let x = src[j] || 0; if (s2) x = (x + (s2[j] || 0)) / 2; v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x)) * 32767, true); }
  return buf;
}
const el=id=>document.getElementById(id)
let english=new URLSearchParams(window.__motionQuery??location.search).get('lang')==='en',busy=false
const tr=(ar,en)=>english?en:ar
const names={'microphone':'ميكروفون','waveform':'موجة صوت','text-card':'بطاقة نص','timeline':'خط زمني','phone':'هاتف','download':'تنزيل','laptop':'حاسوب','chat':'محادثة','notification':'إشعار','folder':'مجلد','checklist':'قائمة مهام','chart':'رسم بياني','button':'زر','comment':'تعليق','coin':'عملة','clock':'ساعة','heart':'قلب','book':'كتاب','bulb':'مصباح','rocket':'صاروخ','map':'خريطة','calendar':'تقويم','gift':'هدية','key':'مفتاح','door':'باب','tree':'شجرة','mosque':'مسجد','lantern':'فانوس','scales':'ميزان','trophy':'كأس','wallet':'محفظة','shield':'درع','mail':'رسالة','globe':'كرة أرضية','fallback':'نص وأيقونة'}
;[[themes,'جرافيت كريمي حبر رمل'],[layouts,'وسط أعلى أسفل'],[transitions,'انزلاق ارتفاع دوران تقريب ميل هبوط موجات سطور مسارات شاشة تحميل تأكيد'],[actions,'نبض تأرجح ارتداد تسجيل تفريغ تصفح تشغيل تنزيل']].forEach(([a,s])=>a.forEach((x,i)=>names[x]=s.split(' ')[i]))
function status(msg){el('status').textContent=msg}
function rows(){
 el('json').value=JSON.stringify(plan,null,2)
 el('rows').replaceChildren()
 plan.forEach((s,i)=>{
 const row=document.createElement('article'),jump=document.createElement('button')
 jump.textContent='▶ '+s.start.toFixed(2);jump.dir='ltr';jump.onclick=()=>{stop();paint(Math.round((s.start+.3*(s.end-s.start))*30))}
 row.append(jump)
 for(const [key,ar,en,opts] of [['ar','النص','Text'],['object','العنصر','Object',objects],['transition','الانتقال','Transition',transitions],['theme','اللون','Theme',themes],['layout','التخطيط','Layout',layouts],['action','الحركة','Action',actions],['label','العنوان','Label'],['content','المحتوى','Content'],['key','كلمة بارزة','Focus word',s.ar.split(' ')]]){
 const label=document.createElement('label'),input=document.createElement(opts?'select':'input')
 label.textContent=tr(ar,en);input.dir='auto'
 if(opts)opts.forEach((x,n)=>input.add(new Option(key==='key'?x:tr(names[x]||x,({grafit:'Graphite',krem:'Cream',tinta:'Ink',pasir:'Sand'})[x]||x),key==='key'?n:x)))
 input.value=s[key];input.onchange=()=>attempt(()=>{
 const edit={...s,[key]:key==='key'?+input.value:input.value}
 if(key==='ar')edit.wt=[]
 setPlan(plan.map((p,j)=>i===j?edit:p));rows();paint(Math.floor(30*(s.start+.72*(s.end-s.start))))
 })
 label.append(input);row.append(label)
 }
 el('rows').append(row)
 })
}
function language(){
 document.documentElement.lang=english?'en':'ar';document.documentElement.dir=english?'ltr':'rtl'
 document.querySelectorAll('[data-ar]').forEach(x=>x.textContent=tr(x.dataset.ar,x.dataset.en))
 el('lang').textContent=tr('English','العربية');rows()
}
async function attempt(fn){try{status('');await fn()}catch(e){status(e.message)}}
function askAI(wav,prompt,schema){
 if(parent===window||!new URLSearchParams(window.__motionQuery??location.search).has('embedded'))throw Error(tr('افتح من داخل تحويل لكرتون أو استخدم JSON','Open in Talk to cartoon or use JSON'))
 return new Promise((ok,no)=>{
 const id='motion-'+crypto.randomUUID()
 function finish(){clearTimeout(timer);removeEventListener('message',receive)}
 function receive(e){const d=e.data;if(e.source!==parent||d?.type!=='fx-asr-res'||d.id!==id)return
 finish();if(d.error)no(Error(d.error));else ok(d.data)}
 const timer=setTimeout(()=>{finish();no(Error(tr('انتهت المهلة','Timed out')))},320000)
 addEventListener('message',receive)
 parent.postMessage({type:'fx-asr',id,wav,prompt,schema},location.origin==='null'?'*':location.origin)
 })
}
function lock(on){busy=on;for(const sel of ['controls','rows','lang'])el(sel).inert=on;document.querySelector('main').inert=on}
function requireVoice(){if(!voice)throw Error(tr('اختر ملف صوت','Select an audio file'))}
function apply(data,align=false){
 if(align){
 requireVoice()
 const parsed=cleanPlan(data)
 data=parsed.map(s=>({...s,end:s.end/parsed.at(-1).end*voice.duration,wt:[]}))
 }
 setPlan(data);rows();status(tr('جاهز','Ready')+' · '+duration.toFixed(2)+' s')
}
async function record(){
 const type=el('format').value
 if(!type)throw Error(tr('استخدم كروم للتصدير','Use Chrome for export'))
 stop();paint(0);lock(true)
 let stream,rec,blob
 try{
 if(type.includes('mp4')&&window.VideoEncoder&&window.AudioEncoder)blob=await encodeMP4()
 else{
 audioContext??=new AudioContext();await audioContext.resume()
 const dest=audioContext.createMediaStreamDestination()
 stream=screenCanvas.captureStream(30);stream.addTrack(dest.stream.getAudioTracks()[0])
 rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:9500000})
 const chunks=[]
 rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
 const done=new Promise((ok,no)=>{rec.onstop=ok;rec.onerror=e=>no(e.error)})
 rec.start(500);startSound(dest)
 const start=performance.now()
 await new Promise(resolve=>{
 function advance(){
 const time=(performance.now()-start)/1000
 if(time>=duration){resolve();return}
 const n=Math.floor(time*30);if(n!==cursor)paint(n)
 status(tr('تصدير','Exporting')+' '+Math.floor(time/duration*100)+'%')
 requestAnimationFrame(advance)}
 advance()})
 await new Promise(r=>setTimeout(r,95));rec.stop();await done
 if(!chunks.length)throw Error(tr('تعذر التصدير','No video data'))
 blob=new Blob(chunks,{type})
 }
 if(window.motionHost){window.motionHost.save(blob,'motion.'+(type.includes('mp4')?'mp4':'webm'));status(tr('تم التصدير','Export complete'));return}
 const a=el('result')
 if(a.href)URL.revokeObjectURL(a.href)
 a.href=URL.createObjectURL(blob);a.download='motion.'+(type.includes('mp4')?'mp4':'webm')
 a.hidden=false;status(tr('تم التصدير','Export complete'))
 }finally{if(rec?.state==='recording')rec.stop();stream?.getTracks().forEach(x=>x.stop());stop();paint(0);lock(false)}
}
window.ready.then(()=>{
 language()
 el('lang').onclick=()=>{english=!english;language()}
 el('apply').onclick=()=>attempt(()=>apply(JSON.parse(el('json').value)))
 el('sync').onclick=()=>attempt(()=>apply(JSON.parse(el('json').value),true))
 el('clear').onclick=()=>{stop();voice=null;el('file').value='';status('')}
 el('file').onchange=()=>attempt(async()=>{
 const f=el('file').files[0];if(!f)return
 stop();voice=null;audioContext??=new AudioContext()
 voice=await audioContext.decodeAudioData(await f.arrayBuffer())
 if(voice.duration>=plan.length/30)apply(plan,true)
 status(f.name+' · '+voice.duration.toFixed(2)+'s · '+tr('طبّق الخطة أو حلّل الصوت','Apply a plan or analyse audio'))
 })
 el('analyse').onclick=()=>attempt(async()=>{
 requireVoice();stop();lock(true);status(tr('جارٍ التحليل','Analysing…'))
 try{apply(await askAI(wav16k(),planPrompt(voice.duration),PLAN_SCHEMA))}finally{lock(false)}
 })
 for(const mime of ['video/mp4;codecs=avc1.420028,mp4a.40.2','video/webm;codecs=vp8,opus'])if(window.MediaRecorder?.isTypeSupported(mime))el('format').add(new Option(mime.includes('mp4')?'MP4':'WebM',mime))
 el('save').onclick=()=>attempt(record)
 addEventListener('keydown',e=>{if(busy)e.stopImmediatePropagation()},true)
})
addEventListener('message',e=>{
 if(e.source!==parent)return
 if(e.data?.type==='motion-stop'&&!busy)stop()
 if(e.data?.type==='motion-lang'&&plan){english=e.data.lang==='en';language()}
})

// Used by bridge.js when Motion runs inside Talk to cartoon.
let analysed=false
window.motionAPI={
 get plan(){return plan},get duration(){return duration},get time(){return cursor/30},get playing(){return playing},
 get analysed(){return analysed},get hasVoice(){return !!voice},
 async load(file){
  stop();audioContext??=new AudioContext()
  const buffer=await audioContext.decodeAudioData(await file.arrayBuffer())
  voice=buffer;analysed=false;track=null
  setPlan([{end:buffer.duration,ar:english?'Your audio is ready':'صوتك جاهز',object:'microphone',action:'record'}]);paint(0)
  return buffer.duration
 },
 async analyse(){
  requireVoice();stop();lock(true)
  try{apply(await askAI(wav16k(),planPrompt(voice.duration),PLAN_SCHEMA));analysed=true}finally{lock(false)}
 },
 update(i,key,value){
  const edit={...plan[i],[key]:value}
  if(key==='ar'){edit.wt=[];edit.key=0}
  setPlan(plan.map((p,j)=>i===j?edit:p))
 },
 theme(id){const at=cursor;setPlan(plan.map(p=>({...p,theme:id})));paint(at)},
 options(kind,lang){
  const all=kind==='object'?objects:transitions
  return all.map(x=>[x,lang==='en'?x.replace(/-/g,' '):names[x]||x.replace(/-/g,' ')])
 },
 language(lang){english=lang==='en'},
 seek(t){stop();paint(Math.round(t*30))},
 toggle(){play()},pause(){stop()},
 async export(){
  if(!el('format').options.length)throw Error(tr('استخدم كروم للتصدير','Use Chrome for export'))
  const f=el('format');f.selectedIndex=0;await record()
 }
}
