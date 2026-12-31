'use strict'
const palet={
 grafit:{bg:'#0B0C0F',permukaan:'#17191F',garis:'#393B43',teks:'#F5F5F2',teksRedup:'#AAACB5',aksen:'#C6FF3D',aksen2:'#8B8F9A'},
 krem:{bg:'#F4F0E8',permukaan:'#FFFFFF',garis:'#CAC6BE',teks:'#141414',teksRedup:'#625F59',aksen:'#FF5A1F',aksen2:'#1F4D3A'},
 tinta:{bg:'#0A0A0A',permukaan:'#161616',garis:'#393939',teks:'#FFFFFF',teksRedup:'#ABABAB',aksen:'#4D5BFF',aksen2:'#FF6B4A'},
 pasir:{bg:'#0F1F1A',permukaan:'#18302A',garis:'#3B554C',teks:'#F3EBDD',teksRedup:'#B0BDB4',aksen:'#E8C27A',aksen2:'#7FD1AE'}
}
const legacyTheme={ocean:'grafit',forest:'pasir',violet:'krem',rose:'tinta'}
const channels=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
function tint(a,b,k){
 const target=channels(b)
 return '#'+channels(a).map((n,i)=>Math.round(n+(target[i]-n)*k).toString(16).padStart(2,'0')).join('')
}
function luminance(c){
 return channels(c).reduce((v,n,i)=>{let x=n/255;return v+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4)},0)
}
const alpha=(c,k)=>c+Math.round(k*255).toString(16).padStart(2,'0')
for(const p of Object.values(palet)){
 const light=luminance(p.bg)>.5
 Object.assign(p,{
 kontras:luminance(p.aksen)>.179?'#080908':'#FFFFFF',
 panel:tint(p.permukaan,p.teks,.052),lapis:tint(p.permukaan,p.teks,.145),
 matte:tint(p.permukaan,p.teks,.61),bayang:light?'#362C1D26':'#00000055',
 tinta:light?p.teks:p.bg,kertas:light?p.permukaan:p.teks,
 emas:'#D1A254',emasTerang:'#EAC784',emasGelap:'#A87A38',
 daun:'#548665',daunMuda:'#81AC78',kayu:'#956746',hati:'#CE6661',
 kulit:'#D99A72',kulitTerang:'#E8AF88',kulitGelap:'#BA7957',
 langit:'#BED0CC',dinding:'#D6CDBE',rambut:'#312D2D'
 })
}
let P=palet.grafit
