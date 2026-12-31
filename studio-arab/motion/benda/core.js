function matte(x,w){return u(x,w,P.matte,tint(P.matte,P.teks,.12))}
function mic(t,p){
 g.save();g.translate(0,-29);
 const pulse=.5+.5*sin(t*12);
 box(-28,134,56,202,14,matte(-28,56))
 for(let k=0;k<2;k++){g.beginPath();g.ellipse(0,330-k*16,164,33,0,0,PI*2);g.fillStyle=k?v(270,80,P.teksRedup,P.panel,P.panel):matte(-164,328);g.fill();g.strokeStyle=P.teksRedup;g.lineWidth=2;g.stroke()}
 for(let [r,col] of [[36,matte(-220,440)],[19,P.permukaan],[6,P.aksen]]){
 g.beginPath();g.moveTo(-199,-61);g.lineTo(-199,40);g.bezierCurveTo(-199,274,199,274,199,40);g.lineTo(199,-61);g.strokeStyle=col;g.lineWidth=r;g.lineCap='round';g.stroke()}
 box(-155,-330,310,477,153,matte(-155,310),P.teksRedup,3)
 box(-142,-317,284,448,141,P.lapis,P.garis,2)
 g.save();box(-130,-305,260,424,130,P.bg);g.clip()
 for(let i=0;i<29;i++)for(let j=0;j<29;j++)dot(-131+i*9.5+(j%2)*4,-302+9*j,2.5,P.garis)
 for(let j=0;j<8;j++){let y=-267+29*j;box(-150,y,300,13,6,matte(-150,300))}
 box(-18,-320,36,310,12,matte(-18,36))
 box(-150,-39,300,174,40,v(-39,174,P.lapis,P.panel))
 box(-150,-42,300,6,2,P.aksen);g.restore()
 for(let a of [-1,1]){dot(a*197,-44,32,matte(a*197-32,64));dot(a*197,-44,19,P.permukaan);dot(a*197,-44,10,P.teksRedup)}
 dot(0,37,32,P.permukaan);dot(0,37,15+4*pulse,P.aksen);
 for(let a of [-1,1])for(let i=0;i<3;i++){let h=18+(1+sin(t*12+i*2))*35;box(a*(268+33*i)-7,-48-h/2,14,h,7,P.aksen)}
 g.restore()
}
function wave(t,p){
 const f=step(p,.71,1),beat=step(p,.12,.46)-step(p,.58,.84)
 g.scale(1,1.1+.42*beat)
 for(let i=0;i<2;i++){
 let k=cl((p-.15-.28*i)*2.1)
 g.beginPath();g.ellipse(0,0,430*k,218*k,.2*sin(t*4),0,PI*2)
 g.strokeStyle=alpha(P.aksen,.32*sin(k*PI));g.lineWidth=2;g.stroke()
 }

 for(let k=0;k<3;k++){let pts=[];for(let x=-440;x<=440;x+=7)pts.push([x,145*sin(x*.012+t*4+k)*cos(x*PI/880)]);line(pts,k===0?alpha(P.aksen,.36):alpha(P.teksRedup,.26),3)}
 const col=P.aksen
 for(let j=-22;j<=22;j++){let h=24+(328+115*sin(j*.47+t*8))*pow(cos(j*.067),2)*(.2+.8*abs(sin(j*.73+5*t)))
 let scan=exp(-((j-48*(p-.45))**2)/22)
 h=mix(h+scan*115,48,f);let y=f*90*sin(j*.16)+beat*54*sin(j*.17-t*7);
 if(scan>.25)dot(j*19,y-h/2-16,6*scan,P.teks);box(j*19-6,y-h/2+8,13,h,7,P.bg);box(j*19-6,y-h/2,13,h,7,col);}
}
function panel(w,h,r){
 const x=-w/2,y=-h/2;g.save();g.shadowColor=P.bayang;g.shadowBlur=44;g.shadowOffsetY=23
 box(x,y,w,h,r,v(y,h,P.panel,P.permukaan),P.garis,2);g.restore()

}
function card(t,p,s){
 for(let i of [-1,1]){g.save();g.translate(i*63,18);g.rotate(i*.14*step(p,0,.21));box(-330,-187,660,375,39,i<0?P.lapis:P.matte,P.teksRedup,2);g.restore()}
 panel(714,424,42)
 dot(278,-131,44,P.aksen);for(let i=-2;i<=2;i++){let h=14+30*abs(cos(i*4+t*10));box(274+i*11,-131-h/2,7,h,3,P.kontras)}
 fit(s.label||'نصّ التسجيل',72,-130,39,292,P.teks);for(let i=0;i<3;i++)dot(-290+i*24,-132,6,P.teksRedup)
 line([[-302,-66],[302,-66]],P.garis,2)
 const w=s.content?s.content.split(' ').slice(0,4):['كلّ','فكرة','تبدأ','بصوتك'];let x=299
 for(let j=0;j<w.length;j++){g.font=font(55);let z=Math.min(510/w.length,g.measureText(w[j]).width);let a=step(p,.1+j*.12,.19+j*.12);if(a>.01){g.globalAlpha*=a;fit(w[j],x-z/2,20+(1-a)*24,55,z,j===3?P.teks:P.teks);g.globalAlpha/=a;x-=z+22}}
 box(x-10,-13,4,64,2,P.aksen)
 for(let j=0;j<47;j++){let h=10+sin(j*7+t*1.2)**2*43;box(293-j*12.8,125-h/2,7,h,4,j/47<p?P.aksen:P.garis)}
}
// A small animated room, cropped differently for each edit.
function vista(x,y,w,h,t,k=0,sub){
 g.save();box(x,y,w,h,Math.min(16,h*.1),P.matte);g.clip()
 g.translate(x+w/2,y+h*.5)
 const wide=w>h, z=wide?w/610:w/402
 g.scale(z,z)
 if(wide){g.translate([72,-65,2][k],28);g.scale([.81,1.04,1.38][k],[.81,1.04,1.38][k])}
 box(-560,-400,1120,800,0,v(-380,740,P.dinding,P.dinding,P.dinding))
 box(-285,-230,220,295,11,v(-230,300,P.langit,P.langit,P.kertas),P.kertas,13)
 dot(-135,-164,31,P.kertas)
 for(let i=0;i<7;i++)box(-278+i*30,-32+21*sin(i),29,70,2,P.matte)
 box(-180,-230,9,294,3,P.kertas);box(-280,-89,215,10,2,P.kertas)
 box(86,-105,247,15,5,P.kayu)
 for(let i=0;i<6;i++)box(105+21*i,-177+6*(i%3),18,72-6*(i%3),3,[P.hati,P.dinding,P.aksen2][i%3])
 line([[131,-390],[131,-265]],P.tinta,5);dot(131,-218,18,P.kertas);
 box(81,-268,100,49,[60,60,5,5],P.emas)
 box(-420,68,840,250,34,P.rambut);box(-330,95,660,165,24,P.matte)
 for(let i=0;i<4;i++){g.save();g.translate(-193,121);g.rotate(i*.5-.65);box(-16,-120,32,121,16,P.daun);g.restore()}
 box(-231,92,81,80,14,P.kayu)
 g.translate(7*sin(t*3),6*sin(t*5))
 line([[-68,80],[-101,142],[-63,181]],P.aksen,43);dot(-63,181,22,P.kulit)
 box(-93,27,186,420,68,v(20,210,P.aksen,P.aksen))
 box(-23,17,46,49,20,P.kulitGelap)
 line([[-39,65],[-39,102]],P.kertas,5);line([[36,65],[36,102]],P.kertas,5)
 g.save();g.translate(75,78);g.rotate(.42+.31*sin(t*7))
 line([[0,0],[20,-63]],P.aksen,46)
 for(let i=-1;i<=1;i++)line([[19,-77],[18+i*14,-111+6*abs(i)]],P.kulit,11)
 dot(20,-83,22,P.kulit);g.restore()
 g.save();g.translate(0,-42);g.rotate(.085*sin(t*3))
 for(let a of [-1,1])dot(a*76,5,18,P.kulit)
 box(-77,-104,154,184,62,u(-77,154,P.kulitGelap,P.kulit,P.kulitTerang))
 for(let [X,Y,R] of [[-61,-60,24],[62,-63,22],[41,-95,36],[-24,-101,46],[-58,-89,27],[5,-114,37]])dot(X,Y,R,P.rambut)
 for(let a of [-1,1]){
 let X=34*a;dot(X,-6,25,P.kertas);dot(X+4*sin(t*3),-6,11,P.tinta);dot(X+4,-10,4,P.kertas)
 g.beginPath();g.arc(X,-6,27,0,PI*2);g.strokeStyle=P.tinta;g.lineWidth=5;g.stroke()
 line([[X-13,-42],[X,-47+3*sin(t*6)],[X+12,-43]],P.tinta,7)}
 line([[-7,-8],[7,-8]],P.tinta,5)
 box(-5,0,13,19,7,P.kulitGelap);box(-19,34,38,10+16*abs(sin(t*10)),10,P.tinta);box(-14,35,28,6,4,P.kertas)
 g.restore();g.restore()
 g.save();g.translate(x+w/2,y+h*(wide?.85:.705));g.scale(z,z)
 let size=wide?32:25;g.font=font(size)
 let txt=sub||['كلّ فكرة','تبدأ بصوتك','كلّ فكرة تبدأ بصوتك'][wide?k:2],width=Math.min(wide?415:355,g.measureText(txt).width+36)
 box(-width/2,-size*.78,width,size*1.65,11,P.bg);fit(txt,0,0,size,width-36,P.teks);g.restore()
}
function timeline(t,p,s){
 panel(870,510,35)
 line([[-381,-186],[-381,-142],[-341,-164],[-381,-186]],P.aksen,7)
 fit(s.label||'المشاهد',225,-171,43,300,P.teks)
 for(let j=0;j<38;j++)box(-388+j*21,-96,3,j%5?11:23,1,P.teksRedup)
 for(let i=0;i<3;i++)vista(-390+263*i,-53,252,117,t+i,i,s.content)
 box(-390,80,778,61,13,P.garis)
 for(let i=0;i<94;i++){let h=6+38*seed(441+i);box(-382+i*8.13,110-h/2,4,h,2,P.teks)}
 for(let i=0;i<3;i++){let x=-389+263*i;box(x,157,251,49,10,[P.matte,P.lapis,P.lapis][i]);for(let j=0;j<3;j++)box(x+15+j*68,176,54,8,3,P.teks)}
 let x=-371+761*step(p,0,.93);line([[x,-102],[x,212]],P.teks,5);line([[x-12,-106],[x+12,-106],[x,-91],[x-12,-106]],P.teks,10);
}
function phone(t,p,s){
 box(-225,-95,11,96,4,P.teksRedup);box(214,-160,13,86,4,P.teksRedup)
 box(-211,-383,444,792,68,matte(-211,444),P.teksRedup,3)
 box(-219,-396,438,792,63,P.bg,matte(-219,438),8)
 g.save();box(-201,-378,402,756,52,P.permukaan);g.clip();vista(-201,-378,402,756,t,0,s.content)
 box(-204,190,408,198,0,v(190,198,alpha(P.tinta,0),alpha(P.tinta,.64),P.tinta))
 g.save();g.globalAlpha*=1-step(p,.56,.77)
 box(-60,-358,120,31,16,P.permukaan);dot(40,-343,6,P.garis)
 for(let a of [-1,1])box(a*13-7,231,14,39,5,P.kertas)
 box(-161,305,322,6,3,alpha(P.kertas,.45));box(-161,305,322*cl(.1+p),6,3,P.aksen);dot(-161+322*cl(.1+p),308,8,P.kertas)
 box(-64,352,128,6,3,P.kertas);g.restore()
 g.restore()

}
function download(t,p){
 let f=step(p,.53,.76);
 for(let j=0;j<2;j++){g.beginPath();g.ellipse(0,0,301+j*42+17*sin(t*4+j),301+j*42+17*sin(t*4+j),0,0,2*PI);g.lineWidth=3;g.strokeStyle=P.garis;g.stroke()}
 const A=[P.panel,P.permukaan],B=[P.aksen,tint(P.aksen,P.bg,.045)]
 g.transform(.91+.06*sin(p*5),-.11+.13*p,0,1,0,0)
 let press=sin(PI*step(p,.45,.68))
 g.translate(0,22*press)

 dot(16,23-press*10,254,P.lapis)
 for(let i=0;i<2;i++){g.save();if(i)g.globalAlpha*=f;dot(0,0,252,v(-252,504,...(i?B:A)));g.restore()}
 g.beginPath();g.arc(0,0,250,0,PI*2);g.strokeStyle=P.garis;g.lineWidth=2;g.stroke()
 g.beginPath();g.arc(0,0,272,-PI/2,-PI/2+PI*2*step(p,.03,.69));g.strokeStyle=P.aksen;g.lineWidth=9;g.stroke()

 g.save();g.globalAlpha*=1-f;let dy=15*sin(t*10)
 line([[0,-118+dy],[0,40+dy]],P.teks,29);line([[-70,-23+dy],[0,48+dy],[70,-23+dy]],P.teks,29);line([[-115,64],[-115,111],[115,111],[115,64]],P.teks,22);g.restore()
 if(f>0){g.save();g.scale(f,f);line([[-107,0],[-30,78],[123,-82]],P.kontras,38);g.restore()
 }
}
const builders={'microphone':mic,waveform:wave,'text-card':card,timeline,phone,download};
