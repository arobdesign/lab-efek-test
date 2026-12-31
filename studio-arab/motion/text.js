const font=(s,w=700)=>w+' '+s+'px "Alexandria","Arial","Tahoma",sans-serif';
function arabic(txt,x,y,size,col){g.font=font(size);g.fillStyle=col;g.direction='rtl';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x,y)}
function label(t,s){
 const j=plan.indexOf(s)-(s.object==='text-card'?1:0),pair=plan[j]?.object==='waveform'&&plan[j+1]?.object==='text-card'
 if(pair){caption(t,plan[j],294,plan[j+1].start);caption(t,plan[j+1],470);return}
 caption(t,s,294)
}
function caption(t,s,y,next=Infinity){
 const c=ctx,words=s.ar.split(' ');c.save();const rtl=/[\u0590-\u08ff]/.test(s.ar);c.direction=rtl?"rtl":"ltr";c.textAlign='center';c.textBaseline='middle';let size=110;c.font=font(size);
 const gap=Math.min(44,220/words.length);const length=()=>words.reduce((a,w)=>a+c.measureText(w).width,0)+(words.length-1)*gap
 if(length()>913){size=Math.max(1,Math.floor(size*(910-gap*(words.length-1))/(length()-gap*(words.length-1))));c.font=font(size)}
 let right=(1080+length())/2;words.forEach((w,j)=>{
 const width=c.measureText(w).width,x=rtl?right-width*.5:1080-right+width*.5;right-=width+gap
 const age=t-s.wt[j];if(age<0)return
 const appear=(j===0?1:step(age,0,.11)),past=Number.isFinite(s.wt[j+1]??next)?step(t,s.wt[j+1]??next,(s.wt[j+1]??next)+.18):0
 c.save();c.translate(x,y);c.globalAlpha=appear;
 const key=j===s.key
 if(key){
 const h=size*1.49,b=width+Math.min(gap*.88,42)
 box(-b/2,-h/2,b,h,Math.min(22,h*.15),P.aksen,null,0,c)
 }
 c.fillStyle=key?P.kontras:tint(P.teks,P.teksRedup,past)
 c.fillText(w,0,-size*.045,width);c.restore()})
 c.restore()
}
