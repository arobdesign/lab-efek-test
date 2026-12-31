function actor(i,t,scale,dx,dy,spin){
 const s=plan[i],p=cl((t-s.start)/(s.end-s.start))
 const n=Object.keys(builders).indexOf(s.object),dive=n===4?step(p,.55,.98):0
 const offset=s.layout==='bottom'?68:s.layout==='high'?-52:0
 const zoom=n<0?1.12+.18*p:[1.06,.88,1.01,.87,1.03,1.25][n]+[.26,.24,.23,.16,.31,.27][n]*p+1.65*dive
 g.save()
 // Leave the title area clear even when the camera travels through the phone.
 if(dive>0){g.beginPath();g.roundRect(34,525,1012,1260,58);g.clip()}
 g.translate(540+dx+12*sin(t*1.04),1080+offset+dy+16*sin(t*2.3)+100*dive)
 g.rotate(spin+(.068*sin(1.78*t+.4)-.02)*(1-dive));g.scale(scale*zoom,scale*zoom)
 if(s.action==='pulse')g.scale(1+.035*sin(12*t),1+.035*sin(12*t))
 if(s.action==='swing')g.rotate(.078*sin(7*t))
 if(s.action==='bounce')g.translate(0,-36*abs(sin(6*t)))
 g.transform(1,.042*cos(t*1.25),.018*sin(t),1,0,0)
 glow(8,108,398,328,P.bayang)
 const draw=builders[s.object]||illustration
 draw(t,p,s)
 g.restore()
}
