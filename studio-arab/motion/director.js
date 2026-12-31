'use strict'
const objects=[...Object.keys(builders),...illustrations,'fallback']
const themes=Object.keys(palet),layouts=['center','high','bottom']
const transitions=['slide','lift','spin','zoom','tilt','drop','grille-to-wave','wave-to-lines','lines-to-tracks','clip-to-screen','screen-to-button','check']
const actions=['pulse','swing','bounce','record','transcribe','scrub','play','download']
const str={type:'STRING'},num={type:'NUMBER'},choice=values=>({...str,enum:values})
const fields={start:num,end:num,ar:str,wt:{type:'ARRAY',items:num},key:{type:'INTEGER'},
 object:choice(objects),action:choice(actions),transition:choice(transitions),theme:choice(themes),layout:choice(layouts),
 label:str,content:str}
const PLAN_SCHEMA={type:'OBJECT',required:['segments'],properties:{segments:{type:'ARRAY',minItems:1,items:{type:'OBJECT',properties:fields,required:Object.keys(fields)}}}}
function planPrompt(seconds){
 return 'Direct a portrait motion graphic. Transcribe the audio exactly in its original language into ar. Cover 0 to '+seconds+' seconds with contiguous shots of 2-6 words, usually 1-2 seconds. wt has one absolute start in seconds per space-separated word, or [] if uncertain. key is the zero-based emphasized word. Choose a literal or metaphorical object matching each line. Use fallback for abstract topics. Vary actions and transitions. Do not add supporting icons. Prefer one theme throughout. Use pulse, swing or bounce for general objects. Use short contextual label and content in the spoken language or empty strings. No invented facts. Return only the JSON object required by the schema.'
}
function wordTimes(s,voice){
 const words=s.ar.split(' '),{start,end,wt}=s
 if(Array.isArray(wt)&&wt.length===words.length&&wt.every((x,i)=>Number.isFinite(x)&&x>=start&&x<end&&(!i||x>wt[i-1])))return wt.slice()
 const energy=[],voiced=[]
 let peak=0
 if(voice){
 const ch=voice.getChannelData(0),sr=voice.sampleRate
 for(let m=0;start+m/30<Math.min(end,voice.duration);m++){
 let e=0;for(let j=Math.floor((start+m/30)*sr);j<Math.min(ch.length,(start+(m+1)/30)*sr);j+=4)e=Math.max(e,Math.abs(ch[j]))
 energy.push(e);peak=Math.max(e,peak)}
 energy.forEach((e,i)=>{if(e>Math.max(.005,.18*peak))voiced.push(start+i/30)})
 }
 const weights=words.map(w=>w.replace(/[\u064b-\u065f]/g,'').length+1.2)
 let total=weights.reduce((a,b)=>a+b,0),n=0
 return weights.map(w=>{const k=n/total;n+=w;return voiced.length>words.length*2?voiced[Math.floor(k*voiced.length)]:start+k*(end-start)})
}
function cleanPlan(input,audio){
 const list=Array.isArray(input)?input:input?.segments
 if(!Array.isArray(list)||!list.length)throw Error('Invalid plan / خطة غير صالحة')
 let last=0
 const pick=(a,x,f)=>a.includes(x)?x:f
 const text=x=>typeof x==='string'?x.trim().replace(/\s+/g,' '):''
 return list.map((item,i)=>{
 if(!item||!Number.isFinite(item.end)||item.end-last<1/30-1e-7||!text(item.ar)||text(item.ar).length>180)throw Error('Invalid segment / مقطع غير صالح '+(i+1))
 const ar=text(item.ar),n=ar.split(' ').length
 const s={start:last,end:item.end,ar,key:Number.isInteger(item.key)&&item.key>=0&&item.key<n?item.key:n-1,
 object:pick(objects,item.object,'fallback'),action:pick(actions,item.action,'pulse'),transition:pick(transitions,item.transition,'zoom'),
 theme:pick(themes,legacyTheme[item.theme]||item.theme,themes[0]),layout:pick(layouts,item.layout,layouts[0]),label:text(item.label).slice(0,32),content:text(item.content).slice(0,55),
 support:[]}
 if(audio&&i===list.length-1)s.end=Math.max(s.end,audio.duration)
 last=s.end;s.wt=wordTimes({...s,wt:item.wt},audio);return s
 })
}
