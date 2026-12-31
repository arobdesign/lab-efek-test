'use strict';
const screenCanvas=document.querySelector('canvas'), ctx=screenCanvas.getContext('2d',{alpha:false});
const layer=document.createElement('canvas');layer.width=1080;layer.height=1920;
const g=layer.getContext('2d');
const PI=Math.PI,{sin,cos,exp,abs,pow}=Math,cl=x=>Math.min(1,Math.max(0,x)),mix=(a,b,u)=>a+(b-a)*u,
 ease=u=>(u=cl(u),u*u*(3-2*u)),step=(x,a,b)=>ease((x-a)/(b-a)),seed=i=>((sin(174.83*i+121)*4359.47)%1+1)%1,
 pop=x=>1-exp(-7*cl(x))*cos(9*cl(x));
let plan;
function grad(c,x,y,X,Y,...colors){const f=c.createLinearGradient(x,y,X,Y);colors.forEach((h,i)=>f.addColorStop(i/(colors.length-1),h));return f}
const v=(y,h,...stops)=>grad(g,0,y,0,y+h,...stops),u=(x,w,...stops)=>grad(g,x,0,x+w,0,...stops);
function box(x,y,w,h,r,color,edge,l=2,c=g){
 c.beginPath();c.roundRect(x,y,w,h,r);if(color){c.fillStyle=color;c.fill()}if(edge){c.lineWidth=Math.min(2,l);c.strokeStyle=edge;c.stroke()}}
function dot(x,y,r,color,c=g){c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=color;c.fill()}
function line(points,color,w=3,c=g){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function glow(x,y,w,h,col,c=g){c.save();c.translate(x,y);c.scale(w,h);let f=c.createRadialGradient(0,0,0,0,0,1);f.addColorStop(0,col);f.addColorStop(1,alpha(P.bg,0));dot(0,0,1,f,c);c.restore()}

function star(x,y,r,col,c=g){c.save();c.translate(x,y);c.fillStyle=col;c.beginPath();for(let i=0;i<8;i++){let a=i*PI/4,b=i%2?r*.24:r;c.lineTo(b*cos(a),b*sin(a))}c.closePath();c.fill();c.restore()}
function stage(t){
 ctx.fillStyle=grad(ctx,0,0,0,1920,P.bg,tint(P.bg,P.permukaan,.37),P.bg)
 ctx.fillRect(0,0,1080,1920)
 glow(540,1540,390,52,P.bayang,ctx)
}
