function fit(txt,x,y,sz,w,col=P.teks){
 g.font=font(sz);arabic(txt,x,y,Math.min(sz,sz*w/Math.max(1,g.measureText(txt).width)),col)
}
const illustrations='heart coin tree lantern gift calendar wallet chart scales rocket trophy'.split(' ')

// Small matte models. Local coordinates in the front plane, light from upper left.
function relief(color,depth=.2){
 return grad(g,-220,-250,175,235,tint(color,P.kertas,depth),color,tint(color,P.tinta,depth))
}
function sculpt(d,fill,edge,width=2){
 const path=new Path2D(d)
 if(fill){g.fillStyle=fill;g.fill(path)}
 if(edge){g.lineWidth=width;g.lineJoin='round';g.lineCap='round';g.strokeStyle=edge;g.stroke(path)}
}
function oval(x,y,w,h,color){
 g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fillStyle=color;g.fill()
}
function depth(draw,amount=18){
 g.save();g.shadowOffsetX=amount*.34;g.shadowOffsetY=amount;g.shadowColor=P.bayang;g.shadowBlur=amount*1.7;draw();g.restore()
}
function rim(x,y,r,col,w){
 g.beginPath();g.arc(x,y,r,0,2*PI);g.strokeStyle=col;g.lineWidth=w;g.stroke()
}
function stamp(t,size){
 g.save();g.scale(size,size)
 const petal='M0 -80 C-64 -170 -184 -62 0 66 C184 -62 64 -170 0 -80Z'
 g.translate(0,20);sculpt(petal,P.emasGelap);g.translate(-3,-6);sculpt(petal,P.emasTerang)
 g.restore()
}
function heartModel(t,p){
 const shape='M0 247 C-32 246 -296 47 -296 -104 C-296 -279 -102 -318 0 -193 C102 -318 296 -279 296 -104 C296 47 32 246 0 247Z'
 g.translate(0,10*sin(t*5))
 g.save();g.translate(11,18);depth(()=>sculpt(shape,tint(P.hati,P.tinta,.45)),27);g.restore()
 const skin=g.createRadialGradient(-108,-142,16,0,-55,337)
 skin.addColorStop(0,tint(P.hati,P.kertas,.28));skin.addColorStop(.65,P.hati);skin.addColorStop(1,tint(P.hati,P.tinta,.32))
 sculpt(shape,skin,alpha(P.kertas,.26))
 g.save();g.scale(.91,.91);g.setLineDash([8,11]);sculpt(shape,null,alpha(P.kertas,.58),3);g.restore()
 // Stitched pulse, revealed from the left.
 g.save();g.beginPath();g.rect(-220,-166,445*step(p,.06,.65),310);g.clip()
 const pulse='M-196 -46 H-91 L-54 -116 L3 67 L62 -83 L90 -46 H196'
 sculpt(pulse,null,tint(P.hati,P.tinta,.22),21);sculpt(pulse,null,P.kertas,12);g.restore()
}
function coinModel(t,p){
 g.scale(.88+.105*cos(t*5),1)
 const r=260,side=20+19*(1-sin(4*t))
 depth(()=>dot(side,10,r,P.emasGelap),26)
 for(let i=-21;i<=21;i++){
 const a=i*.071,x=r*cos(a),y=r*sin(a)
 line([[x,y],[x+side,y+10]],tint(P.emasGelap,P.tinta,.25),4)
 }
 dot(0,0,r,relief(P.emas,.24));rim(0,0,251,P.emasTerang,5)
 rim(0,0,212,P.emasGelap,6);rim(0,-4,208,P.emasTerang,3)
 for(let i=0;i<84;i++){const a=i*PI/42;dot(232*cos(a),232*sin(a),4,P.emasGelap)}
 dot(0,0,199,relief(P.emas,.13))
 stamp(t,1.28)
 for(const sign of [-1,1]){
 g.save();g.scale(sign,1)
 sculpt('M24 176 Q140 155 163 20',null,P.emasGelap,4)
 for(let j=0;j<6;j++){
 const a=.28+j*.205
 g.save();g.translate(165*cos(a),171*sin(a));g.rotate(a-.65);oval(0,0,7,19,P.emasTerang);g.restore()
 }
 g.restore()
 }
}
function treeModel(t,p){
 const bark=tint(P.kayu,P.tinta,.32)
 oval(0,271,178,26,alpha(P.tinta,.32))
 sculpt('M-142 268 Q-21 228 -31 -58 H33 Q21 237 135 268 Q40 261 12 283 Q-68 256 -142 268Z',u(-48,96,bark,P.kayu,bark))
 for(let i=-1;i<=1;i++)sculpt('M'+(i*14)+' 72 q-7 105 '+(i*22)+' 161',null,alpha(P.emasTerang,.44),3)
 for(const sign of [-1,1]){
 g.save();g.scale(sign,1)
 sculpt('M9 173 Q30 102 159 20 L205 -60 M115 57 Q97 12 111 -55',null,P.kayu,23)
 sculpt('M9 170 Q30 99 159 17',null,alpha(P.emasTerang,.35),4)
 g.restore()
 }
 const crowns=[[-99,-135,132],[120,-123,125],[3,-201,135],[-189,-24,107],[188,-16,108],[7,-69,148]]
 crowns.forEach(([x,y,r],j)=>{
 g.save();g.translate(x+sin(t*3+j)*6,y);g.rotate(.04*sin(t*4+j))
 const z=.84+.16*pop((p-.06*j)/.38);g.scale(z,z)
 const f=g.createRadialGradient(-r*.35,-r*.48,0,0,0,r)
 f.addColorStop(0,P.daunMuda);f.addColorStop(.77,P.daun);f.addColorStop(1,tint(P.daun,P.tinta,.34))
 depth(()=>dot(0,0,r,f),10)
 for(let n=0;n<14;n++){
 const angle=n*2.4+j,d=r*Math.sqrt((n+1)/17)
 g.save();g.translate(d*cos(angle),d*sin(angle));g.rotate(.6*sin(angle*5))
 sculpt('M0 9 Q-24 7 -23 -11 Q-3 -12 0 9 Q3 -15 21 -16 Q22 4 0 9Z',alpha(n%3?P.daunMuda:P.tinta,.46));g.restore()
 }
 if(j>=3){dot(-38,-14,13,P.emas);dot(49,24,10,P.emasTerang)}
 g.restore()
 })
}
function lanternModel(t,p){
 g.rotate(.095*sin(t*5))
 const brass=relief(P.emas),steel=relief(P.lapis)
 rim(0,-287,43,P.emasGelap,14);rim(0,-290,42,P.emasTerang,6)
 depth(()=>sculpt('M-182 -125 L-151 207 H151 L182 -125Z',steel),24)
 for(let j=-1;j<=1;j++){
 g.save();g.translate(j*103,0);g.transform(1,0,-j*.04,1,0,0)
 const glass=v(-142,338,P.emasGelap,P.emasTerang,tint(P.emas,P.kertas,.48+.07*sin(9*t)),P.emas)
 sculpt('M-44 183 V-39 Q-44 -89 0 -116 Q44 -89 44 -39 V183Z',glass,P.emasGelap,6)
 for(let k=-1;k<=1;k++)sculpt('M0 '+(k*80-23)+' l29 40 -29 40 -29 -40Z',null,alpha(P.emasGelap,.56),3)
 g.restore()
 }
 for(const x of [-167,-57,57,167])line([[x,-116],[x*.89,185]],P.emas,10)
 sculpt('M-194 -122 Q-174 -191 -77 -219 L0 -264 L77 -219 Q174 -191 194 -122Z',steel,P.emasGelap)
 for(let n=-2;n<=2;n++)sculpt('M0 -248 Q'+(n*60)+' -226 '+(n*79)+' -130',null,P.emas,5)
 for(const y of [-135,194,241]){
 const w=y<0?403:y===194?348:394
 depth(()=>box(-w/2,y-14,w,28,12,brass,P.emasTerang),6)
 }
 box(-168,207,336,23,6,P.lapis)
 for(let x=-141;x<151;x+=28)dot(x,218,5,P.emas)
}
function giftModel(t,p){
 const ribbon=relief(P.aksen,.12),paper=relief(P.lapis,.12)
 const height=step(p,.15,.53)-step(p,.64,.95)
 depth(()=>box(-241,-83,482,328,26,paper,P.garis),26)
 sculpt('M144 -81 H224 Q241 -81 241 -64 V226 Q241 245 222 245 H144Z',alpha(P.tinta,.28))
 box(-77,-83,78,328,3,ribbon);box(185,-83,29,328,3,ribbon)
 box(-241,-88,482,37,15,P.garis);oval(-30,-74,185,12,P.tinta)
 g.save();g.translate(0,-111-86*height);g.rotate(.09*height)
 for(const a of [-1,1]){
 g.save();g.translate(-35,0);g.scale(a,1)
 sculpt('M0 -32 C92 -217 247 -63 89 -34 L0 -29 M0 -32 Q79 -112 124 -31',null,P.aksen,28)
 sculpt('M0 -32 C92 -217 247 -63 89 -34',null,alpha(P.kertas,.28),5);g.restore()
 }
 depth(()=>box(-261,-40,522,92,18,relief(P.lapis),P.matte),12)
 box(157,-40,102,92,15,alpha(P.tinta,.23));box(-84,-40,88,92,3,ribbon);box(181,-40,36,92,3,ribbon)
 box(-65,-85,60,48,17,ribbon)
 g.restore()
}
function illustration(t,p,s){
 const tag=s.label||s.content
 g.save();g.translate(0,tag?-62:0)
 const draw={heart:heartModel,coin:coinModel,tree:treeModel,lantern:lanternModel,gift:giftModel,calendar:calendarModel,wallet:walletModel,chart:chartModel,scales:scalesModel,rocket:rocketModel,trophy:trophyModel}[s.object]
 if(draw)draw(t,p,s)
 else{star(0,-99,123+10*sin(t*6),P.aksen);fit(s.ar,0,102,110,681)}
 g.restore()
 if(tag){depth(()=>box(-253,255,506,85,39,P.permukaan,P.garis),8);fit(tag,0,296,39,451)}
}
function calendarModel(t,p,s){
 depth(()=>box(-252,-209,516,467,42,relief(P.matte),P.garis),23)
 for(let j=3;j>=0;j--)box(-251,-209+j*9,501,433,35,P.kertas,P.garis)
 box(-252,-217,503,118,[34,34,0,0],relief(P.aksen))
 for(const x of [-158,0,158]){
 dot(x,-161,21,P.tinta)
 depth(()=>box(x-13,-257,26,106,13,matte(x-13,26),P.garis),6)
 }
 line([[-224,-89],[223,-89]],P.garis,2)
 fit(s.content||String(1+Math.floor(27*p)),0,24,154,420,P.tinta)
 for(let i=-3;i<=3;i++){
 const x=i*58
 if(i===Math.min(3,Math.floor(p*7)-3))dot(x,160,23,P.aksen)
 else dot(x,160,9,P.garis)
 }
 sculpt('M247 156 L180 224 Q234 228 247 195Z',P.garis)
 sculpt('M247 156 L180 224 V176 Q180 156 200 156Z',relief(P.dinding),P.garis)
}
function walletModel(t,p){
 const leather=tint(P.rambut,P.kayu,.31),seam=alpha(P.emasTerang,.64)
 depth(()=>box(-278,-168,550,379,48,relief(P.rambut),P.tinta),24)
 for(let i=0;i<2;i++){
 g.save();g.translate(-23+i*43,-99-i*20-pop(p/.68)*(i?33:82));g.rotate(i?.12:-.16)
 depth(()=>box(-213,-100,426,232,24,i?relief(P.aksen):relief(P.kertas),P.garis),10)
 if(i){
 box(-174,-62,75,55,10,P.emasTerang,P.emasGelap)
 line([[-174,-35],[-99,-35]],P.emasGelap,2)
 for(let x of [-151,-126])line([[x,-62],[x,-7]],P.emasGelap,2)
 dot(120,-36,28,P.kertas);dot(151,-36,28,alpha(P.kertas,.67))
 }else box(-213,-62,426,40,1,P.rambut)
 g.restore()
 }
 depth(()=>box(-283,-88,566,304,47,v(-88,304,tint(leather,P.kayu,.3),leather),P.rambut),15)
 g.save();g.setLineDash([8,7]);box(-264,-70,527,268,32,null,seam);g.restore()
 depth(()=>box(73,-11,239,133,[55,24,24,55],relief(leather),P.rambut),13)
 dot(142,53,37,P.rambut);dot(142,50,30,relief(P.emas));rim(142,50,21,P.emasTerang,2)
 line([[-219,137],[-121,137]],seam,5)
}
function chartModel(t,p){
 depth(()=>box(-318,-222,642,442,40,P.garis),20)
 box(-322,-236,640,442,41,P.permukaan,P.garis)
 for(let j=0;j<4;j++){
 const y=145-82*j;line([[-264,y],[262,y]],P.garis,2)
 }
 const points=[]
 for(let i=0;i<5;i++){
 const x=-225+110*i,h=[64,130,106,181,233][i]*pop((p-i*.085)/.55)
 const col=i===4?P.aksen:tint(P.garis,P.matte,.68)
 depth(()=>box(x-33,145-h,66,h+.1,9,relief(col,.13)),8)
 if(h>17)box(x-30,145-h,60,9,5,tint(col,P.kertas,.25))
 points.push([x,99-h])
 }
 line(points,P.teks,7)
 for(const [x,y] of points){dot(x,y,12,P.teks);dot(x,y,6,P.permukaan)}
}
function scalesModel(t,p){
 const brass=relief(P.emas,.18),iron=relief(P.rambut)
 depth(()=>box(-155,239,310,45,16,iron),17)
 box(-122,215,244,28,11,brass)
 sculpt('M-85 218 L-26 170 L-14 -160 H14 L26 170 L85 218Z',u(-27,54,P.emasGelap,P.emasTerang,P.emas),P.emasGelap)
 for(let y of [154,176,-82])box(-39,y,78,16,7,brass,P.emasGelap)
 g.translate(0,-146)
 const swing=.20*cos(t*5)*(1-step(p,.53,.95))
 g.rotate(swing)
 sculpt('M-237 -6 Q-110 -5 0 -33 Q110 -5 237 -6 V10 Q112 8 0 18 Q-112 8 -237 10Z',brass,P.emasGelap)
 for(let a of [-1,1]){
 g.save();g.translate(a*211,0);g.rotate(-swing)
 rim(0,0,17,P.emasGelap,8)
 for(let x of [-113,0,113])line([[0,14],[x,226]],P.rambut,5)
 depth(()=>sculpt('M-121 224 C-108 323 108 323 121 224Z',brass,P.emasGelap),14)
 oval(0,224,122,24,P.emasTerang);oval(0,222,109,16,P.emasGelap)
 box(-28,294,56,12,6,brass)
 g.restore()
 }
 dot(0,0,52,iron);rim(0,0,44,P.emasTerang,4);dot(0,0,23,brass)
 sculpt('M-15 -46 L0 -113 L15 -46Z',P.emasGelap)
}
function rocketModel(t,p){
 g.rotate(.58);g.translate(0,14*sin(7*t))
 const red=relief(P.aksen)
 const flame=270+33*sin(21*t)
 sculpt('M-52 155 Q-52 226 0 '+flame+' Q58 218 52 155Z',P.aksen)
 sculpt('M-28 155 L0 233 L28 155Z',P.emasTerang)
 for(let a of [-1,1]){
 g.save();g.scale(a,1)
 depth(()=>sculpt('M59 -6 Q169 32 156 198 Q117 145 41 124Z',red),14)
 sculpt('M83 44 Q132 71 144 146 L75 98Z',alpha(P.tinta,.14));g.restore()
 }
 box(-72,106,144,64,18,relief(P.rambut))
 for(let y of [136,151])box(-72,y,144,6,3,P.matte)
 depth(()=>sculpt('M0 -297 C-126 -182 -135 30 -71 123 H71 C135 30 126 -182 0 -297Z',u(-105,210,P.dinding,P.kertas,P.dinding),P.garis),16)
 sculpt('M0 -297 Q-42 -260 -71 -184 Q0 -158 71 -184 Q44 -260 0 -297Z',red)
 dot(0,-60,75,P.matte);dot(0,-60,65,P.rambut);dot(0,-60,51,relief(P.langit))
 sculpt('M-36 -72 Q-24 -103 12 -95',null,P.kertas,7)
 for(let n=-3;n<=3;n++)dot(n*22,78,5,P.matte)
 sculpt('M-86 96 Q0 112 86 96 L71 124 H-71Z',red)
}
function trophyModel(t,p){
 const brass=relief(P.emas,.17),bronze=P.emasGelap
 for(const a of [-1,1]){
 g.save();g.scale(a,1)
 const handle='M160 -162 C348 -243 315 -8 134 17'
 sculpt(handle,null,bronze,41);sculpt(handle,null,P.emas,30);sculpt(handle,null,P.emasTerang,7)
 g.restore()
 }
 depth(()=>box(-172,206,344,91,20,relief(P.rambut),P.tinta),24)
 box(-181,271,362,29,10,P.rambut);box(-115,222,230,48,7,brass)
 for(const a of [-1,1])dot(93*a,246,5,bronze)
 sculpt('M-129 211 Q-16 161 -32 68 H32 Q16 161 129 211Z',u(-66,132,bronze,P.emasTerang,P.emas,bronze))
 for(const y of [113,132,190])box(y===190?-125:-49,y,y===190?250:98,18,7,brass,bronze)
 depth(()=>sculpt('M-204 -223 C-200 -55 -140 101 0 101 C140 101 200 -55 204 -223Z',u(-205,410,bronze,P.emas,P.emasTerang,P.emas,bronze),bronze),14)
 oval(0,-220,213,37,P.emasTerang);oval(0,-222,196,25,bronze)
 sculpt('M-155 -142 Q-139 -34 -93 14 M155 -142 Q139 -34 93 14',null,alpha(P.emasTerang,.7),6)
 dot(0,-62,82,bronze);dot(0,-65,77,P.emasTerang);dot(0,-65,68,P.emas)
 g.save();g.translate(0,-65);const z=.82+.18*pop(p/.57);g.scale(z,z)
 g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,r=i%2?26:57;g.lineTo(r*cos(a),r*sin(a))}g.closePath();g.fillStyle=P.kertas;g.fill();g.restore()
}
