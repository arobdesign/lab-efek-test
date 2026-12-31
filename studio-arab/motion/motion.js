function render(seconds){
 const t=Math.min(duration-.00001,Math.max(0,seconds)),i=plan.findIndex(s=>t<s.end)
 ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;P=palet[plan[i].theme];stage(t);g.clearRect(0,0,1080,1920)
 const blur=compose(t,i)
 ctx.save();ctx.filter='blur('+Math.round(blur*4)+'px)';ctx.drawImage(layer,0,0);ctx.restore();label(t,plan[i])
}
window.render=render;
const toggle=document.querySelector('#toggle'),seek=document.querySelector('input[type=range]'),out=document.querySelector('output');
let playing=false,origin=0,cursor=0,request=0;
function paint(n){cursor=Math.max(0,Math.min(frames,n));seek.value=cursor;render(Math.min(frames-1,cursor)/30);out.textContent=(cursor/30).toFixed(1)+' / '+duration.toFixed(2)}
// Shared PCM synthesis for local playback and the MP4 mix.
function effects(rate=48000){
 const samples=new Float32Array(Math.ceil(rate*duration))
 let state=421
 function sound(start,type,duration,gain){
 let smooth=0,phase=0
 for(let n=0;n<duration*rate;n++){
 const r=n/(duration*rate),x=Math.round(start*rate)+n
 state=(Math.imul(state,1664525)+1013904223)>>>0
 let noise=state/2147483648-1
 smooth+=(noise-smooth)*(.035+.21*r)
 phase+=2*Math.PI*(type==='pop'?260+630*r:1380-700*r)/rate
 const tone=type==='air'?smooth*Math.sin(Math.PI*r)**2:
  (type==='pop'?Math.sin(phase):.6*noise+.4*Math.sin(phase))*Math.exp(-6*r)*Math.min(1,r*42)
 if(x<samples.length)samples[x]+=gain*tone
 }
 }

 for(const s of plan){
 if(s.start)sound(s.start-.18,'air',.36,.135)
 sound(s.start+.08,'pop',.14,.085)
 sound(s.start+(s.end-s.start)*.52,'click',.06,.083)
 }
 return samples
}
let audioContext,source,track,voice,voiceSource,duration,frames
function startSound(dest){
 if(!window.AudioContext)return
 audioContext??=new AudioContext()
 audioContext.resume()
 if(!track){const fx=effects();track=audioContext.createBuffer(1,fx.length,48000);track.copyToChannel(fx,0)}
 function playBuffer(buffer){
 if(cursor/30>=buffer.duration)return
 const node=audioContext.createBufferSource();node.buffer=buffer;node.connect(dest||audioContext.destination);node.start(0,cursor/30);return node
 }
 source=playBuffer(track);if(voice)voiceSource=playBuffer(voice)
}
function setPlan(data){
 const next=cleanPlan(data,voice)
 stop();plan=next;duration=plan.at(-1).end;seek.max=frames=Math.ceil(duration*30-1e-7);track=null;paint(0)
}
function stop(){source?.stop();voiceSource?.stop();source=null;playing=false;cancelAnimationFrame(request);toggle.textContent='▶'}
function tick(now){let n=Math.floor((now-origin)*.03);if(cursor!==n)paint(n);if(n>=frames)stop();else request=requestAnimationFrame(tick)}
function play(){if(playing)return stop();if(cursor===frames)paint(0);startSound();playing=true;toggle.textContent='Ⅱ';origin=performance.now()-cursor*1000/30;request=requestAnimationFrame(tick)}
window.ready=(async()=>{
 const initial=/^https?:$/.test(location.protocol)?await (await fetch('plan.json')).json():JSON.parse(document.querySelector('#offline').textContent)
 await document.fonts.load('700 124px Alexandria','صوتك').catch(()=>{});await document.fonts.ready;setPlan(initial);toggle.onclick=screenCanvas.onclick=play;seek.oninput=()=>{stop();paint(+seek.value)}
 document.querySelector('#reset').onclick=()=>{stop();paint(0)}
 document.onkeydown=e=>{if(e.code==='Space'&&!e.target.matches('button,input,select,textarea')){e.preventDefault();play()}}
 return plan.length
})();
