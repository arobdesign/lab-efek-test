/* Story layer for Clip to Cartoon: every sentence gets its own beat (place, people, object) picked from its words,
   and some beats cut away from the speaker to act out what is being said. */
var zMat=(c,r=.6,x)=>new se.MeshStandardMaterial({color:c,roughness:r,...x});
function zGrp(){return new se.Group}
function zAdd(g,geo,mat,x=0,y=0,z=0,rz=0,rx=0){let m=new se.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,0,rz);m.castShadow=!0;g.add(m);return m}
function zBox(g,w,h,d,c,x,y,z,rz,rx){return zAdd(g,new se.BoxGeometry(w,h,d),zMat(c),x,y,z,rz,rx)}
function zCyl(g,a,b,h,c,x,y,z,rz,rx){return zAdd(g,new se.CylinderGeometry(a,b,h,24),zMat(c),x,y,z,rz,rx)}
function zSph(g,r,c,x,y,z){return zAdd(g,new se.SphereGeometry(r,20,14),zMat(c),x,y,z)}
function zCone(g,r,h,c,x,y,z,rz,rx){return zAdd(g,new se.ConeGeometry(r,h,24),zMat(c),x,y,z,rz,rx)}
function zTor(g,r,t,c,x,y,z,arc=6.2832,rz,rx){return zAdd(g,new se.TorusGeometry(r,t,10,32,arc),zMat(c,.4),x,y,z,rz,rx)}
function zSign(g,w,h,draw,x,y,z){let cv=document.createElement("canvas");cv.width=256;cv.height=Math.round(256*h/w);let q=cv.getContext("2d");draw(q,256,cv.height);let t=new se.CanvasTexture(cv);t.colorSpace=se.SRGBColorSpace;return zAdd(g,new se.PlaneGeometry(w,h),zMat("#ffffff",.8,{map:t,side:se.DoubleSide}),x,y,z)}
var Z_GOLD="#f2b630",Z_GRN="#2f9e5b",Z_RED="#d8413a",Z_BLU="#2f6bff",Z_INK="#2a2a35",Z_WHT="#f4f1ea",Z_WOOD="#8a5a34",Z_STONE="#cbb48e",Z_SKIN="#c99a6a";
function zBeast(g,c,{neck=.3,hump=0,horn=0,ear=.1,len=.9,leg=.45,mane}={}){
  zSph(g,.3,c,0,leg+.2,0).scale.set(len/.6,.85,.75);
  for(let x of[-len*.35,len*.35])for(let z of[-.14,.14])zCyl(g,.05,.04,leg,c,x,leg/2,z);
  zCyl(g,.08,.12,neck+.2,c,len*.48,leg+.3+neck/2,0,-.6);let hx=len*.48+neck*.55+.06,hy=leg+.42+neck;
  zSph(g,.14,c,hx,hy,0).scale.set(1.3,.9,.9);zSph(g,.02,Z_INK,hx+.07,hy+.05,.12);
  for(let z of[-.08,.08])zCone(g,.04,ear,c,hx-.05,hy+.15,z);
  if(hump)zSph(g,.2,c,-.08,leg+.45,0).scale.set(1.1,.9,.8);
  if(horn)for(let z of[-.07,.07])zTor(g,.09,.018,"#e8dcc0",hx-.1,hy+.14,z,3.4);
  if(mane)for(let i=0;i<5;i++)zSph(g,.07,mane,len*.34+i*.06,leg+.45+i*neck*.16,0);
  zCyl(g,.02,.04,.3,mane||c,-len*.55,leg+.15,0,-.4)
}
function zTree(g,x,z,s=1){zCyl(g,.06*s,.1*s,.7*s,Z_WOOD,x,.35*s,z);for(let[a,b,r]of[[0,.95,.36],[-.24,.8,.25],[.25,.82,.26],[.05,1.2,.22]])zSph(g,r*s,"#3f8f4a",x+a*s,b*s,z)}
function zPalm(g,x,z,s=1){for(let i=0;i<7;i++)zCyl(g,.07*s,.09*s,.2*s,"#9a6a3a",x+Math.sin(i*.4)*.04*s,(.1+i*.19)*s,z);
  for(let i=0;i<8;i++){let a=i*.785,l=zCone(g,.09*s,.75*s,"#2f8a45",x+Math.cos(a)*.3*s,1.38*s,z+Math.sin(a)*.3*s);l.rotation.set(Math.sin(a)*1.9,0,-Math.cos(a)*1.9);l.scale.z=.3}
  for(let i=0;i<9;i++)zSph(g,.05*s,"#7a3a18",x+Math.cos(i*2)*.1*s,(1.2-(i%3)*.07)*s,z+Math.sin(i*2)*.1*s)}
function zBuild(g,c,cols,roof){zBox(g,1.3,.12,.6,Z_STONE,0,.06,0);zBox(g,1.15,.62,.4,c,0,.43,-.05);
  for(let i=0;i<cols;i++)zCyl(g,.05,.05,.6,Z_WHT,-.48+i*.96/(cols-1),.42,.2);zBox(g,1.3,.1,.62,Z_STONE,0,.78,0);
  if(roof==="dome"){zAdd(g,new se.SphereGeometry(.34,24,12,0,6.3,0,1.6),zMat(Z_GOLD,.35,{metalness:.6}),0,.82,0);zCyl(g,.012,.012,.3,Z_INK,0,1.25,0)}
  else{let r=zCone(g,.78,.34,c,0,1,0);r.scale.z=.45;r.rotation.y=Math.PI/4}}
var MK={
 money(g){for(let k=0;k<3;k++)for(let i=0;i<5-k;i++){zBox(g,.5,.05,.28,Z_GRN,-.3+k*.34,.03+i*.06,k*.08);zBox(g,.12,.052,.282,Z_WHT,-.3+k*.34,.03+i*.06,k*.08)}
   for(let i=0;i<6;i++)zCyl(g,.11,.11,.035,Z_GOLD,.25,.02+i*.04,.32);let c=zCyl(g,.2,.2,.05,Z_GOLD,-.3,.55,.1,0,1.57);zTor(g,.13,.015,"#b8860b",-.3,.55,.13)},
 piggy(g){zSph(g,.38,"#f09ab0",0,.46,0).scale.set(1.25,1,1);zCyl(g,.13,.13,.12,"#e27c96",.48,.46,0,1.57);for(let z of[-.13,.13]){zCone(g,.09,.16,"#e27c96",.22,.86,z);zSph(g,.028,Z_INK,.4,.6,z)}
   for(let x of[-.24,.2])for(let z of[-.18,.18])zCyl(g,.07,.07,.2,"#e27c96",x,.1,z);zCyl(g,.12,.12,.03,Z_GOLD,-.06,1.04,0,0,1.57)},
 bank(g){zBuild(g,"#e8e0d0",5);zSign(g,.6,.18,(q,w,h)=>{q.fillStyle="#1d3a5f";q.fillRect(0,0,w,h);q.fillStyle="#fff";q.font="bold 52px sans-serif";q.textAlign="center";q.textBaseline="middle";q.fillText("بنك",w/2,h/2)},0,.78,.33)},
 parliament(g){zBuild(g,"#ece6d8",6,"dome")},
 chart(g){zBox(g,1.2,.05,.3,Z_INK,0,.02,0);[.3,.48,.4,.72,1].forEach((h,i)=>zBox(g,.16,h,.16,i>3?Z_GOLD:Z_BLU,-.44+i*.22,h/2,0));
   let a=zCyl(g,.025,.025,1.2,Z_GRN,-.02,.85,.14,-.95);zCone(g,.08,.17,Z_GRN,.49,1.21,.14,-.95)},
 shop(g){zBox(g,1.1,.45,.45,Z_WOOD,0,.23,0);for(let x of[-.55,.55])zCyl(g,.025,.025,1.1,Z_WOOD,x,.55,.2);for(let i=0;i<8;i++)zBox(g,.15,.05,.62,i%2?Z_RED:Z_WHT,-.525+i*.15,1.12,.06,0,.35);
   for(let i=0;i<12;i++)zSph(g,.08,["#e8862a",Z_RED,"#8ab82f",Z_GOLD][i%4],-.4+i%6*.16,.52+(i>5)*.1,.05)},
 cart(g){zBox(g,.8,.4,.5,"#c8ccd4",0,.55,0);for(let i=0;i<5;i++)zBox(g,.03,.4,.52,"#8a909c",-.32+i*.16,.55,0);zCyl(g,.02,.02,.5,Z_INK,-.55,.85,0,.9);
   for(let x of[-.28,.28])for(let z of[-.22,.22])zCyl(g,.09,.09,.05,Z_INK,x,.1,z,0,1.57);zBox(g,.3,.28,.3,"#c89a5a",-.12,.88,0);zBox(g,.24,.36,.24,Z_RED,.2,.9,0)},
 contract(g){zSign(g,.72,.95,(q,w,h)=>{q.fillStyle="#fbf8f0";q.fillRect(0,0,w,h);q.fillStyle="#1d3a5f";q.fillRect(30,28,w-60,26);q.fillStyle="#b8b2a4";for(let i=0;i<9;i++)q.fillRect(30,80+i*24,w-60-(i%3)*30,8);q.strokeStyle="#2f6bff";q.lineWidth=6;q.beginPath();q.moveTo(36,h-30);q.bezierCurveTo(70,h-80,90,h,150,h-45);q.stroke();q.strokeStyle="#d8413a";q.beginPath();q.arc(w-60,h-48,28,0,7);q.stroke()},0,.6,0);
   zCyl(g,.035,.035,.7,Z_INK,.45,.55,.08,-.5);zCone(g,.035,.1,Z_GOLD,.27,.22,.08,2.64)},
 books(g){[[Z_RED,.8],[Z_BLU,.72],[Z_GRN,.66],[Z_GOLD,.56]].forEach(([c,w],i)=>{zBox(g,w,.14,.5,c,(i%2)*.06,.07+i*.15,0);zBox(g,w-.06,.1,.52,Z_WHT,(i%2)*.06+.04,.07+i*.15,0)});zBox(g,.42,.56,.06,"#7a4bd6",.02,.9,0,-.12)},
 pen(g){zCyl(g,.09,.09,1,Z_GOLD,0,.62,0,-.5);zCone(g,.09,.2,Z_SKIN,-.29,.1,0,2.64);zCyl(g,.095,.095,.16,"#e27c96",.27,1.12,0,-.5)},
 board(g){zBox(g,1.25,.82,.05,Z_WOOD,0,.8,-.03);zSign(g,1.15,.72,(q,w,h)=>{q.fillStyle="#1f4a3a";q.fillRect(0,0,w,h);q.fillStyle="#eef";q.font="bold 40px sans-serif";q.textAlign="center";q.fillText("أ ب ت",w/2,55);q.fillText("1 + 1 = 2",w/2,110);q.fillRect(30,128,w-60,4)},0,.8,.01);for(let x of[-.5,.5])zCyl(g,.025,.025,.5,Z_WOOD,x,.2,0)},
 globe(g){zSph(g,.42,Z_BLU,0,.72,0);for(let i=0;i<14;i++){let a=i*2.4,b=Math.acos(1-2*(i+.5)/14);zSph(g,.12,Z_GRN,.34*Math.sin(b)*Math.cos(a),.72+.34*Math.cos(b),.34*Math.sin(b)*Math.sin(a))}zTor(g,.49,.022,Z_GOLD,0,.72,0,3.6,.6);zCyl(g,.03,.03,.22,Z_GOLD,0,.18,0);zCyl(g,.25,.3,.08,Z_WOOD,0,.04,0)},
 gradcap(g){zCyl(g,.3,.33,.28,Z_INK,0,.5,0);zBox(g,.95,.05,.95,Z_INK,0,.67,0).rotation.y=.78;zCyl(g,.012,.012,.45,Z_GOLD,.45,.48,.05,.12);zCone(g,.06,.16,Z_GOLD,.48,.22,.05)},
 podium(g){zBox(g,.6,.8,.4,Z_WOOD,0,.4,0);zBox(g,.75,.07,.5,"#6a3f22",0,.83,0,0,.2);for(let x of[-.14,.14]){zCyl(g,.012,.012,.3,Z_INK,x,1,0,x);zSph(g,.05,Z_INK,x*1.3,1.15,0)}zTor(g,.13,.02,Z_GOLD,0,.45,.21)},
 flag(g){zCyl(g,.025,.025,1.5,"#aab",-.45,.75,0);for(let i=0;i<8;i++)zBox(g,.12,.6,.03,Z_GRN,-.37+i*.115,1.18+Math.sin(i*.9)*.05,Math.sin(i*.9)*.07);zSph(g,.05,Z_GOLD,-.45,1.53,0);zCyl(g,.2,.25,.08,Z_STONE,-.45,.04,0)},
 ballot(g){zBox(g,.75,.55,.5,"#dfe6f0",0,.3,0);zBox(g,.4,.02,.06,Z_INK,0,.58,0);zBox(g,.34,.4,.012,Z_WHT,0,.82,0,.15);zSign(g,.4,.28,(q,w,h)=>{q.strokeStyle="#2f9e5b";q.lineWidth=26;q.beginPath();q.moveTo(50,h/2);q.lineTo(110,h-35);q.lineTo(210,35);q.stroke()},0,.3,.26)},
 fort(g){zBox(g,.95,.55,.4,Z_STONE,0,.28,0);for(let x of[-.58,.58]){zCyl(g,.21,.24,.95,"#bfa378",x,.48,0);for(let i=0;i<6;i++)zBox(g,.08,.12,.08,"#bfa378",x+Math.cos(i)*.17,1,Math.sin(i)*.17)}
   for(let i=0;i<5;i++)zBox(g,.11,.13,.4,Z_STONE,-.36+i*.18,.61,0);zBox(g,.24,.36,.05,"#4a2c18",0,.18,.2);zCyl(g,.12,.12,.05,"#4a2c18",0,.36,.2,0,1.57)},
 scroll(g){zSign(g,.85,.8,(q,w,h)=>{q.fillStyle="#e8d5a8";q.fillRect(0,0,w,h);q.fillStyle="#6a4a20";q.font="bold 30px serif";q.textAlign="center";["كان يا ما كان","في قديم الزمان","قصة تُروى","عبر الأجيال"].forEach((t,i)=>q.fillText(t,w/2,55+i*50))},0,.65,0);for(let y of[.23,1.07]){zCyl(g,.06,.06,.95,"#c9ab72",0,y,0,1.57);for(let x of[-.52,.52])zSph(g,.07,Z_WOOD,x,y,0)}},
 swords(g){for(let s of[-1,1]){zBox(g,.08,.95,.03,"#d6dbe4",s*.02,.72,s*.02,s*.6);let x=s*.29,y=.32;zBox(g,.28,.06,.08,Z_GOLD,x*.93,y+.04,s*.02,s*.6);zCyl(g,.035,.035,.22,"#5a3420",x*1.17,y-.1,s*.02,s*.6)}zCyl(g,.32,.32,.06,Z_RED,0,.62,-.1,0,1.57);zTor(g,.33,.03,Z_GOLD,0,.62,-.06)},
 laptop(g){zBox(g,.95,.05,.62,"#aeb6c4",0,.03,0);zBox(g,.8,.01,.32,Z_INK,0,.06,-.05);zBox(g,.95,.62,.04,"#aeb6c4",0,.36,-.33,0,-.18);zSign(g,.86,.52,(q,w,h)=>{q.fillStyle="#101830";q.fillRect(0,0,w,h);["#57d3ff","#8ef29a","#ffd166","#ff7aa2"].forEach((c,i)=>{q.fillStyle=c;for(let j=0;j<2;j++)q.fillRect(20+j*26+(i%2)*20,18+(i*2+j)*17,60+(i*37+j*53)%110,8)})},0,.37,-.3).rotation.x=-.18},
 phone(g){zBox(g,.55,1.08,.07,Z_INK,0,.62,0);zSign(g,.48,.96,(q,w,h)=>{q.fillStyle="#2b3f8f";q.fillRect(0,0,w,h);["#ff5c7a","#ffd166","#4ade80","#57d3ff","#c084fc","#fb923c"].forEach((c,i)=>{for(let j=0;j<3;j++){q.fillStyle=c;q.beginPath();q.roundRect(24+j*76,50+i*68,58,52,14);q.fill()}})},0,.62,.04);zSph(g,.1,Z_RED,.3,1.14,.08)},
 robot(g){zBox(g,.55,.5,.36,"#cfd6e4",0,.55,0);zBox(g,.44,.34,.34,"#e6ebf5",0,1.04,0);for(let x of[-.1,.1]){zAdd(g,new se.SphereGeometry(.055,12,8),new se.MeshBasicMaterial({color:"#57d3ff"}),x,1.07,.18)}zCyl(g,.012,.012,.16,Z_INK,0,1.29,0);zSph(g,.045,Z_RED,0,1.38,0);
   for(let s of[-1,1]){zCyl(g,.05,.05,.42,"#8a93a8",s*.36,.56,0,s*.35);zSph(g,.075,Z_BLU,s*.43,.34,0);zCyl(g,.07,.07,.3,"#8a93a8",s*.15,.15,0)}zSph(g,.07,Z_GOLD,0,.56,.19)},
 server(g){for(let k of[-.33,.33]){zBox(g,.55,1.1,.4,Z_INK,k,.55,0);for(let i=0;i<7;i++){zBox(g,.47,.1,.02,"#39415a",k,.15+i*.14,.21);for(let j=0;j<3;j++)zAdd(g,new se.SphereGeometry(.017,8,6),new se.MeshBasicMaterial({color:["#4ade80","#57d3ff","#ffd166"][(i+j)%3]}),k-.15+j*.07,.15+i*.14,.23)}}},
 bulb(g){zAdd(g,new se.SphereGeometry(.36,24,16),zMat("#ffe27a",.3,{emissive:"#c89a10",emissiveIntensity:.6}),0,.86,0);zCyl(g,.17,.2,.2,"#aab",0,.43,0);zCyl(g,.11,.08,.12,Z_INK,0,.27,0);for(let i=0;i<7;i++){let a=-.5+i*.69;zBox(g,.04,.17,.03,Z_GOLD,Math.cos(a)*.55,.86+Math.sin(a)*.55,0,a-1.57)}},
 stetho(g){zTor(g,.34,.04,Z_INK,0,.82,0,3.14,3.14);for(let x of[-.34,.34]){zCyl(g,.04,.04,.34,Z_INK,x,1,0,x*.4);zSph(g,.06,"#aab",x*1.2,1.18,0)}zCyl(g,.035,.035,.3,Z_INK,0,.34,0);zCyl(g,.17,.17,.09,"#c8ccd4",0,.14,0,0,1.57);zTor(g,.12,.02,Z_RED,0,.14,.06)},
 medicine(g){zCyl(g,.25,.25,.6,"#e8862a",-.15,.3,0);zCyl(g,.27,.27,.14,Z_WHT,-.15,.67,0);zBox(g,.3,.1,.02,Z_RED,-.15,.34,.25);zBox(g,.1,.3,.02,Z_RED,-.15,.34,.25);for(let[x,z,r]of[[.3,.1,.6],[.46,-.05,1.9],[.28,-.2,-.8]]){zCyl(g,.07,.07,.14,Z_RED,x,.08,z,1.57);zCyl(g,.07,.07,.14,Z_WHT,x+.14,.08,z,1.57)}},
 fruit(g){zCyl(g,.55,.3,.24,Z_WOOD,0,.12,0);for(let i=0;i<11;i++){let a=i*1.7,r=i<7?.33:.13;zSph(g,.16,[Z_RED,"#e8862a","#8ab82f",Z_GOLD,"#8a3ab0"][i%5],Math.cos(a)*r,.32+(i<7?0:.19),Math.sin(a)*r*.7)}},
 heartbeat(g){for(let s of[-1,1])zSph(g,.25,Z_RED,s*.19,.9,0);zCone(g,.41,.55,Z_RED,0,.56,0,3.14).scale.z=.55;zSign(g,1.25,.32,(q,w,h)=>{q.strokeStyle="#4ade80";q.lineWidth=7;q.beginPath();q.moveTo(0,h/2);[[60,0],[80,-18],[105,30],[125,-28],[145,0],[256,0]].forEach(([x,y])=>q.lineTo(x,h/2+y));q.stroke()},0,.14,.1).material.transparent=!0},
 dumbbell(g){zCyl(g,.05,.05,1,"#9aa2b4",0,.55,0,1.57);for(let s of[-1,1])for(let[d,r]of[[.36,.3],[.48,.22]])zCyl(g,r,r,.1,Z_INK,s*d,.55,0,1.57)},
 stairs(g){for(let i=0;i<5;i++)zBox(g,.26,.19*(i+1),.4,i>3?Z_GOLD:Z_BLU,-.52+i*.26,.095*(i+1),0);zCyl(g,.012,.012,.45,Z_INK,.52,1.17,0);zBox(g,.24,.16,.02,Z_RED,.65,1.31,0)},
 mountain(g){zCone(g,.75,1.15,"#8a7460",0,.58,0);zCone(g,.27,.42,Z_WHT,0,.95,0);zCone(g,.45,.7,"#6f5c4a",-.55,.35,.1);zCyl(g,.012,.012,.4,Z_INK,0,1.33,0);zBox(g,.26,.16,.02,Z_RED,.14,1.44,0)},
 trophy(g){zCyl(g,.34,.18,.5,Z_GOLD,0,.85,0);for(let s of[-1,1])zTor(g,.17,.035,Z_GOLD,s*.36,.9,0,3.6,s>0?-1.8:1.3);zCyl(g,.05,.08,.3,Z_GOLD,0,.45,0);zBox(g,.5,.18,.34,Z_WOOD,0,.21,0);zBox(g,.62,.1,.42,"#6a3f22",0,.06,0);zSph(g,.07,"#fff2b0",.14,1.02,.28)},
 target(g){[[.55,Z_RED],[.43,Z_WHT],[.31,Z_RED],[.19,Z_WHT],[.08,Z_RED]].forEach(([r,c],i)=>zCyl(g,r,r,.06,c,0,.75,i*.012,0,1.57));zCyl(g,.022,.022,.6,Z_INK,.2,.92,.34,-.75,.9);zCone(g,.07,.16,Z_BLU,.42,1.11,.6,-.75,.9);for(let x of[-.3,.3])zCyl(g,.03,.03,.45,Z_WOOD,x,.18,-.1,x*.6)},
 calendar(g){zBox(g,.95,.9,.08,Z_WHT,0,.55,0);zBox(g,.95,.22,.09,Z_RED,0,.92,0);for(let x of[-.25,.25])zTor(g,.07,.016,Z_INK,x,1.04,.02);zSign(g,.85,.6,(q,w,h)=>{q.fillStyle="#f4f1ea";q.fillRect(0,0,w,h);for(let i=0;i<20;i++){q.fillStyle=i===12?"#d8413a":"#c9c4b8";q.fillRect(14+i%5*48,12+Math.floor(i/5)*42,36,30)}},0,.46,.05)},
 sun(g){zAdd(g,new se.SphereGeometry(.34,24,16),new se.MeshBasicMaterial({color:"#ffd34a"}),0,.8,0);for(let i=0;i<10;i++){let a=i*.628;zCone(g,.07,.22,"#ffb020",Math.cos(a)*.55,.8+Math.sin(a)*.55,0,a-1.57)}},
 raincloud(g){for(let[x,y,r]of[[-.3,1,.24],[0,1.1,.32],[.32,1,.25],[0,.95,.28]])zSph(g,r,"#aab4c8",x,y,0);for(let i=0;i<12;i++)zCyl(g,.018,.018,.14,"#57a8ff",-.45+i%6*.18,.25+(i%3)*.17+(i>5)*.1,(i%2)*.1,-.15)},
 fire(g){for(let a of[0,1.05,-1.05])zCyl(g,.06,.06,.7,Z_WOOD,0,.08,0,1.57,0).rotation.y=a;[["#e8461e",.3,.8,0],["#ff9418",.22,.6,.05],["#ffdd40",.13,.4,.1]].forEach(([c,r,h,z],i)=>zAdd(g,new se.ConeGeometry(r,h,14),new se.MeshBasicMaterial({color:c}),(i-1)*.04,.1+h/2,z+i*.08))},
 tree(g){zTree(g,0,0,1.1);zSph(g,.06,Z_RED,.2,.95,.36);zSph(g,.06,Z_RED,-.18,1.15,.3)},
 palms(g){zPalm(g,-.35,0,1);zPalm(g,.4,-.2,.75);zCyl(g,.75,.75,.05,"#d8b070",0,.02,0)},
 house(g){zBox(g,.95,.62,.6,"#e8d8b8",0,.31,0);let r=zCone(g,.82,.45,"#b8503a",0,.84,0);r.rotation.y=.785;r.scale.z=.7;zBox(g,.2,.34,.03,Z_WOOD,0,.17,.31);for(let x of[-.3,.3])zBox(g,.17,.17,.03,"#7ac4ff",x,.4,.31);zBox(g,.12,.3,.12,Z_STONE,.28,.95,0)},
 bed(g){zBox(g,1.2,.2,.7,Z_WOOD,0,.15,0);zBox(g,1.14,.16,.66,Z_WHT,0,.32,0);zBox(g,.7,.18,.68,Z_BLU,.22,.34,0);zBox(g,.26,.14,.48,"#fff",-.4,.46,0);zBox(g,.09,.72,.72,"#6a3f22",-.62,.36,0)},
 mosque(g){zBox(g,1,.48,.55,"#e8dcc0",0,.24,0);zAdd(g,new se.SphereGeometry(.32,24,12,0,6.3,0,1.6),zMat("#2f9e7a",.4),0,.48,0);zCyl(g,.01,.01,.2,Z_GOLD,0,.88,0);for(let x of[-.64,.64]){zCyl(g,.08,.09,1.15,"#e8dcc0",x,.58,0);zCyl(g,.11,.11,.05,Z_GOLD,x,.95,0);zCone(g,.1,.24,"#2f9e7a",x,1.27,0)}
   for(let x of[-.3,0,.3]){zBox(g,.14,.2,.02,"#4a3420",x,.1,.28);zCyl(g,.07,.07,.02,"#4a3420",x,.2,.28,0,1.57)}},
 kaaba(g){zBox(g,.8,.85,.8,"#14141a",0,.43,0);for(let[y,h]of[[.66,.1],[.84,.015]])zBox(g,.81,h,.81,Z_GOLD,0,y,0);zBox(g,.16,.34,.02,Z_GOLD,.15,.24,.41);g.rotation.y=.6},
 car(g){zBox(g,1.25,.26,.55,Z_RED,0,.3,0);zBox(g,.68,.28,.52,Z_RED,-.08,.56,0);zBox(g,.28,.2,.54,"#9fd8ff",-.24,.56,0);zBox(g,.28,.2,.54,"#9fd8ff",.1,.56,0);for(let x of[-.4,.4])for(let z of[-.27,.27]){zCyl(g,.15,.15,.1,Z_INK,x,.16,z,0,1.57);zCyl(g,.06,.06,.11,"#ccd",x,.16,z,0,1.57)}for(let z of[-.17,.17])zSph(g,.05,"#ffe27a",.63,.34,z)},
 plane(g){zCyl(g,.16,.16,1.15,Z_WHT,0,.75,0,1.57);zSph(g,.16,Z_WHT,.57,.75,0);zCone(g,.16,.34,Z_WHT,-.73,.75,0,1.57);zBox(g,.3,.03,1.3,Z_BLU,.02,.73,0);zBox(g,.18,.03,.52,Z_BLU,-.68,.8,0);zBox(g,.22,.34,.03,Z_BLU,-.7,.98,0,.35);for(let i=0;i<6;i++)zSph(g,.03,"#57a8ff",-.3+i*.13,.8,.15);g.rotation.z=.18},
 suitcase(g){zBox(g,.8,.62,.28,"#c8702a",0,.4,0);for(let x of[-.24,.24])zBox(g,.07,.63,.29,"#8a4a18",x,.4,0);zTor(g,.13,.03,Z_INK,0,.72,0,3.14);for(let x of[-.3,.3])zSph(g,.05,Z_INK,x,.05,0)},
 cup(g){zCyl(g,.28,.2,.46,Z_WHT,0,.3,0);zTor(g,.13,.035,Z_WHT,.29,.32,0,3.6,-1.8);zCyl(g,.25,.25,.02,"#5a3018",0,.53,0);zCyl(g,.46,.46,.03,Z_RED,0,.04,0);for(let i=0;i<6;i++)zAdd(g,new se.SphereGeometry(.035,8,6),zMat("#ffffff",1,{transparent:!0,opacity:.55}),Math.sin(i*1.8)*.07,.66+i*.1,0)},
 bread(g){zCyl(g,.55,.55,.04,Z_WOOD,0,.02,0);for(let[x,y]of[[-.18,.12],[.2,.11],[0,.24]])zSph(g,.24,"#d8a055",x,y,0).scale.set(1.2,.55,1);for(let i=0;i<7;i++)zSph(g,.015,"#f8e8c0",-.12+i*.04,.37,(i%2)*.08-.04)},
 camel(g){zBeast(g,"#c99a5a",{neck:.55,hump:1,leg:.6});zBox(g,.3,.06,.5,Z_RED,-.08,1.22,0)},
 goat(g){zBeast(g,"#e8e2d8",{neck:.22,horn:1,ear:.14,len:.7,leg:.32})},
 horse(g){zBeast(g,"#8a4a24",{neck:.42,leg:.55,mane:"#2a1608"})},
 bird(g){zSph(g,.26,"#3f9ae8",0,.75,0).scale.set(1.3,1,1);zSph(g,.16,"#3f9ae8",.3,.95,0);zCone(g,.05,.16,Z_GOLD,.49,.93,0,-1.57);zSph(g,.025,Z_INK,.36,1,.13);for(let z of[-.22,.22])zBox(g,.34,.04,.3,"#2b6fb8",-.05,.82,z,.25,z);zCone(g,.1,.36,"#2b6fb8",-.45,.72,0,1.75);zCyl(g,.015,.015,.3,Z_WOOD,.05,.4,0);zBox(g,.9,.05,.06,Z_WOOD,0,.25,0)},
 idea(g){MK.bulb(g)}
};
/* what the words talk about. w: word stems (Arabic without harakat, or English), i: things (p: = ready 3D prop), c: people, e: place */
var SK={biz:{e:["office","shop","souk","cafe"],i:["chart","contract","shop"]},money:{e:["bank","souk","shop"],i:["money","piggy","bank"]},edu:{e:["classroom","office","park"],i:["books","board","globe"]},
  pol:{e:["stage","street","office"],i:["podium","flag","ballot"]},hist:{e:["desert","alley","souk"],i:["fort","scroll","camel"]},tech:{e:["office","room","cafe"],i:["laptop","phone","robot"]},
  health:{e:["hospital","park","gym","kitchen"],i:["heartbeat","fruit","stetho"]},self:{e:["summit","hill","street","gym"],i:["stairs","target","trophy"]},deen:{e:["mosque","haram","desert"],i:["mosque","p:tasbih","p:rehal"]},
  family:{e:["living","majlis","kitchen","park"],i:["house","p:heart","p:gift"]},life:{e:["street","park","alley","beach"],i:["p:clock","p:door","bulb"]}};
var LEX=(()=>{let T=`
biz|تجار تاجر متجر دكان محل بضاعه بيع بعت يبيع shop store sell trade|shop cart||shop
biz|شركه مشروع اعمال ريادي company business startup|chart contract||office
biz|عقد اتفاق صفقه توقيع contract deal sign|contract|father|office
biz|زبون عميل عملاء تسويق اعلان customer client market|cart phone|son|shop
biz|ربح ارباح مكسب نمو مبيعات profit growth sales|chart money||office
biz|اداره مدير موظف فريق اجتماع manager team meeting employee|contract laptop|father son|office
money|مال اموال فلوس ريال دينار دولار درهم راتب money cash salary|money p:coins||bank
money|بنك مصرف قرض دين فايده ربا bank loan debt interest|bank contract||bank
money|ادخار وفر يوفر استثمر استثمار save saving invest|piggy chart||bank
money|فقر فقير غني ثروه rich poor wealth|money piggy||souk
money|صدقه زكاه تبرع charity donate|p:charity p:coins|son|mosque
money|شراء اشتري يشتري تسوق سعر اسعار buy price shopping|cart money|mother|shop
edu|علم تعلم يتعلم دراسه درس learn study lesson knowledge|books board||classroom
edu|كتاب كتب قراءه اقرا يقرا book read|books||classroom
edu|مدرسه طالب طلاب معلم استاذ فصل school student teacher class|board books|son daughter|classroom
edu|جامعه شهاده تخرج university degree graduate|gradcap books||classroom
edu|كتب قلم يكتب كتابه write pen|pen contract||classroom
edu|عالم الدنيا دول بلاد world country|globe||classroom
edu|فكره افكار عقل تفكير فكر idea think mind|bulb||office
pol|سياسه حكومه وزير رييس ملك حاكم government president king policy|podium flag|father|stage
pol|انتخاب تصويت صوت vote election|ballot flag||street
pol|برلمان مجلس قانون نظام parliament law|parliament podium||street
pol|دوله وطن شعب امه nation people homeland|flag globe|father mother son|street
pol|خطاب خطبه جمهور يتكلم speech audience|podium|father son|stage
pol|حرب سلاح معركه قتال war battle fight|swords fort||desert
hist|تاريخ قديم زمان اجداد history ancient past|scroll fort||alley
hist|قصه حكايه روي story tale once|scroll p:lantern|father son|majlis
hist|قلعه حصن مدينه castle fort city|fort||desert
hist|قافله رحله صحرا هجره caravan desert journey|camel p:camel||desert
deen|الله ربنا رب دعا دعاء god allah pray|p:sajadah p:tasbih||mosque
deen|صلاه صلي مسجد جامع prayer mosque|mosque||mosque
deen|قران ايه سوره quran verse|p:rehal mosque||mosque
deen|حج عمره كعبه مكه hajj umrah makkah mecca|kaaba||haram
deen|رسول نبي صحابه سيره prophet companions|scroll palms||desert
deen|جنه ثواب اجر heaven reward|palms p:gift||park
deen|موت قبر اخره مات death grave died|p:grave p:hourglass||grave
deen|صبر توكل شكر حمد ايمان patience faith gratitude|p:tasbih sun||mosque
deen|ذنب توبه معصيه نار sin repent hell|fire p:chain||tunnel
tech|هاتف جوال موبايل تطبيق phone mobile app|phone||cafe
tech|كمبيوتر حاسوب لابتوب برمجه برنامج computer laptop code software|laptop||office
tech|انترنت موقع شبكه سيرفر internet website server data|server globe||office
tech|ذكاء اصطناعي روبوت تقنيه تكنولوجيا ai robot technology tech|robot laptop||office
tech|فيديو محتوي منشور متابع سوشيال video content post follower social|phone p:heart||room
health|صحه مرض مريض وجع health sick ill pain|heartbeat medicine||hospital
health|طبيب دكتور مستشفي علاج doctor hospital treatment|stetho medicine|mother|hospital
health|دوا ادويه medicine pill|medicine||hospital
health|اكل طعام غذا فاكهه خضار food eat fruit diet|fruit bread|mother|kitchen
health|رياضه تمرين تمرن تتمرن نادي جيم عضلات sport gym exercise training|dumbbell||gym
health|قلب نفس قلق توتر heart stress anxiety|heartbeat||park
health|نوم نام ينام sleep|bed p:moon||room
self|نجاح نجح فوز فاز success win|trophy stairs||summit
self|هدف طموح حلم goal dream ambition|target mountain||summit
self|تعب جهد اجتهاد مثابره عمل يعمل effort hard work|stairs dumbbell||office
self|فشل خساره سقط يسقط fail lose fall|stairs raincloud||rain
self|طريق خطوه بدايه ابدا يبدا start step path begin|stairs p:door||hill
self|صعب تحدي مشكله ازمه hard challenge problem crisis|mountain p:chain||tunnel
self|قمه جبل summit mountain top|mountain||summit
self|مفتاح سر فرصه باب key secret chance door|p:key p:door||street
family|اسره عائله بيت منزل family home house|house|father mother son|living
family|اب ابي ابو ابوي والد والدين اهل father dad parents|p:heart|father son|majlis
family|ام امي والده mother mom|p:heart|mother daughter|kitchen
family|ابن اولاد طفل اطفال بنت child children kid son daughter|p:gift|son daughter|park
family|زوج زوجه زواج wife husband marriage|p:heart house|wife|living
family|صديق اصدقا صاحب ناس جيران ضيف friend people guest neighbour|cup p:dates|father son|majlis
family|حب يحب محبه love|p:heart|wife daughter|park
life|وقت ساعه يوم ايام عمر دقيقه time hour day life|p:clock p:hourglass||street
life|سنه شهر موعد غدا بكره year month tomorrow date|calendar||office
life|صباح فجر شمس morning sun dawn|sun||park
life|ليل ليله قمر night moon|p:moon||summit
life|مطر غيم حزن حزين rain sad|raincloud||rain
life|نار حريق غضب fire angry|fire||desert
life|شجره زرع ارض ثمر tree plant seed|tree||park
life|نخل نخله تمر date palm|palms p:dates||grove
life|سفر مسافر طياره مطار travel flight airport trip|plane suitcase||airport
life|سياره طريق شارع سواقه car drive road|car||street
life|قهوه شاي coffee tea|cup p:dates|father|cafe
life|خبز رزق bread provision|bread||kitchen
life|حيوان غنم ماعز خروف goat sheep animal|goat||hill
life|حصان خيل فرس horse|horse||hill
life|جمل ناقه ابل camel|camel||desert
life|طير عصفور bird|bird tree||park
life|هديه عيد gift eid|p:gift|son daughter|living`;
  return T.trim().split("\n").map(l=>{let[k,w,i,c,e]=l.split("|");return{k,w:w.split(" "),i:i?i.split(" "):[],c:c?c.split(" "):[],e}})})();
var mkNorm=w=>String(w).toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/ئ/g,"ي").replace(/[^a-z\u0621-\u064A]/g,"");
function mkHits(word){
  let w=mkNorm(word);if(w.length<2)return[];
  if(/^[a-z]/.test(w))return LEX.filter(x=>x.w.some(s=>w===s||w===s+"s"));
  let v=[w],a=w.replace(/^(وال|فال|بال|كال|ولل|ال|لل)/,"");v.push(a);if(/^[وفبكل]/.test(w))v.push(w.slice(1),w.slice(1).replace(/^ال/,""));
  /* plural and pronoun endings */
  for(let x of[...v])v.push(x.replace(/(ها|هم|كم|نا|ون|ين|ات|ان|ي|ك|ه)$/,""));
  for(let x of[...v])/ت$/.test(x)&&v.push(x.slice(0,-1)+"ه");
  return LEX.filter(x=>x.w.some(s=>/^[a-z]/.test(s)?!1:v.includes(s)))
}
/* cut the talk into beats of about 3 s and give each one its own picture */
function mkStory(list){
  if(!Array.isArray(list)||!list.length)return list;
  let segs=list.filter(s=>s&&s.end>s.start).sort((a,b)=>a.start-b.start),tally={};
  for(let s of segs)for(let w of[...String(s.ar||"").split(/\s+/),...String(s.en||"").split(/\s+/)])for(let h of mkHits(w))tally[h.k]=(tally[h.k]||0)+1;
  let topic=Object.keys(tally).sort((a,b)=>tally[b]-tally[a])[0]||"life",out=[],nth=0,envAt=0,shelf=0,lastMan=!1,recent=[];
  for(let s of segs){
    let ar=String(s.ar||"").trim().split(/\s+/).filter(Boolean),en=String(s.en||"").trim().split(/\s+/).filter(Boolean),d=s.end-s.start,
        n=Math.max(1,Math.min(6,Math.round(d/3),Math.floor(ar.length/2)||1)),t=s.start;
    let cuts=[0];for(let j=1;j<n;j++){let c=Math.round(ar.length*j/n);for(let o of[0,-1,1])if(/[.،,؛!؟?]$/.test(ar[c+o-1]||"")){c+=o;break}cuts.push(Math.max(cuts[j-1]+1,c))}cuts.push(ar.length);
    let len=ar.map(w=>w.length+2),all=len.reduce((a,b)=>a+b,0)||1,done=0;
    for(let j=0;j<n;j++,nth++){
      let words=ar.slice(cuts[j],cuts[j+1]),eng=en.slice(Math.round(en.length*cuts[j]/(ar.length||1)),Math.round(en.length*cuts[j+1]/(ar.length||1)));
      done+=len.slice(cuts[j],cuts[j+1]).reduce((a,b)=>a+b,0);let end=j===n-1?s.end:s.start+d*done/all;
      let hits=[],hw="";for(let w of[...words,...eng]){let h=mkHits(w);if(h.length){hits.push(...h);hw||=w}}
      let hit=hits.find(h=>!recent.includes(h))||hits[0],g={...s,start:t,end,ar:words.join(" "),en:eng.join(" "),wt:void 0,_wt:void 0,shot:void 0};
      t=end;recent=[hit,...recent].slice(0,3);
      if(Array.isArray(s.wt)&&s.wt.length===ar.length)g.wt=s.wt.slice(cuts[j],cuts[j+1]);
      if(hw){g.kw_ar=/[a-z]/i.test(hw)?g.kw_ar:hw.replace(/[.،,؛!؟?]/g,"")}
      else if(j){g.kw_ar=g.kw_en=""}
      let cat=SK[hit?hit.k:topic],prevEnv=out.length?out[out.length-1].env:"";
      let env=hit&&hit.e!==prevEnv?hit.e:s.env&&s.env!==prevEnv&&s.env!=="stage"?s.env:cat.e[envAt++%cat.e.length];
      if(env===prevEnv)env=cat.e[envAt++%cat.e.length];
      if(s.env==="bedroom"||s.env==="car"||/pray|sujud|rukuk/.test(s.act||"")){out.push(g);continue}
      let items=hit?hit.i.slice(0,3):[cat.i[shelf++%cat.i.length]],cast=[...new Set(hits.flatMap(h=>h.c))].slice(0,3),kind;
      /* the speaker opens; after that he shares the screen: things, people, him with things */
      if(cast.length)kind="people";
      else if(!nth)kind="with";
      else if(hit&&(lastMan||nth%3===1))kind="thing";
      else if(!hit&&nth%3===2)kind="thing";
      else kind=nth%4===3&&!hit?"man":"with";
      lastMan=kind==="man"||kind==="with";
      g.env=env;g.story={kind,items};g.props=[];g.cast=kind==="people"?cast.map((id,i)=>({id,pos:["left","right","behind_left"][i],act:["talk","listen","point"][i]})):[];
      g.act=g.act==="walk_in"&&!nth?"walk_in":"stand";g.quran=s.quran;
      out.push(g)}
  }
  return out
}
function mkProp(c,id){
  c.story||(c.story={});
  if(!c.story[id]){
    let inner,ready=null;
    if(id.startsWith("p:")){ready=Lo(se,id.slice(2),{RoundedBoxGeometry:aa});inner=ready.obj}else{inner=zGrp();MK[id]?.(inner)}
    let holder=zGrp(),spin=zGrp(),box=new se.Box3().setFromObject(inner),size=box.getSize(new se.Vector3),k=1/Math.max(.05,size.y,size.x*.85);
    if(!isFinite(k))k=1;
    inner.scale.multiplyScalar(k);let mid=box.getCenter(new se.Vector3);inner.position.set(-mid.x*k,-box.min.y*k,-mid.z*k);
    spin.add(inner);holder.add(spin);c.scene.add(holder);c.story[id]={holder,spin,inner,ready}
  }
  return c.story[id]
}
var mkDisc=null;
/* put the beat on stage; runs after the camera is final so a cut-away can take it over */
function mkStage(c,o,e,r,people){
  mkDress(c);
  if(c.story)for(let k in c.story)c.story[k].holder.visible=!1;
  if(c.disc)c.disc.visible=!1;
  c.blob.visible=!c.env.lying;
  let s=o.story;if(!s||c.env.lying||lt(o.act))return;
  let away=s.kind==="thing"||s.kind==="people",m=c.manBase,dur=Math.max(.5,o.end-o.start),p=Math.min(1,r/dur),cam=c.cam;
  if(away){
    c.man.visible=!1;Ge&&(Ge.obj.visible=!1);c.blob.visible=!1;
    let side=Be.indexOf(o)%2?1:-1;
    cam.fov=50;cam.clearViewOffset();cam.position.set(m.x+side*(.75-.5*p),m.y+1.5,m.z+(s.kind==="thing"?3.9:4.3)-.55*p);cam.lookAt(m.x,m.y+(s.kind==="thing"?1.05:.95),m.z);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  }
  if(s.kind==="people"){people.forEach((q,i)=>{let x=[-.42,.42,0,-.9][i]??0;q.obj.position.set(m.x+x,m.y,m.z+(i===2?-.7:0));q.obj.rotation.y=-x*.35});
    if(!people.length)c.man.visible=!Ge,Ge&&(Ge.obj.visible=!0);}
  if(s.kind==="man"||s.kind==="people")return;
  let thing=s.kind==="thing";
  s.items.slice(0,thing?3:2).forEach((id,i)=>{
    let q=mkProp(c,id),age=r-.08-i*(thing?.35:.5);if(age<0)return;
    let grow=mkBack(age/.45),size=thing?(i?.5:.95):.48,
        x=thing?[0,-.52,.52][i]:[-.56,.56][i],y=thing?[.72,.12,.12][i]:[1.05,1.5][i],z=thing?[0,.45,.45][i]:.25;
    q.holder.visible=!0;q.holder.position.set(m.x+x,m.y+y+Math.sin(e*1.8+i*2)*.035+(1-mkOut(age/.45))*(i?-.3:.5),m.z+z);
    q.holder.scale.setScalar(Math.max(.001,size*grow));q.spin.rotation.y=Math.sin(e*.9+i)*.4+(1-mkOut(age/.6))*2.2;
    q.ready?.update?.(age,dur-.08)
  });
  if(thing){
    c.disc||(c.disc=(()=>{let g=zGrp();zCyl(g,.62,.62,.05,"#f4ead6",0,0,0);zTor(g,.64,.022,Z_GOLD,0,.02,0,6.2832,0,1.5708);c.scene.add(g);return g})());
    c.disc.visible=!0;c.disc.position.set(m.x,m.y+.66,m.z);c.disc.scale.setScalar(Math.max(.001,mkBack(r/.35)))
  }
}
/* places the talk can go that the first set did not have */
function mkPlace(build){
  return(T,scene)=>{
    let g=zGrp();scene.add(g);let upd=build(g,scene)||(()=>{});
    scene.add(new se.HemisphereLight("#ffffff","#8a8070",1.15));let d=new se.DirectionalLight("#fff0d8",1.7);d.position.set(-4,7,5);d.castShadow=!0;d.shadow.mapSize.set(1024,1024);Object.assign(d.shadow.camera,{left:-6,right:6,top:6,bottom:-6,far:25});scene.add(d);
    g.traverse(q=>{q.isMesh&&(q.receiveShadow=!0)});
    return{update:upd,man:[0,0,1.2],key:["#ffe8d0",4,[-1.6,2.8,4.4]],rim:["#e0ecff",3,[2,2.4,-2]],exposure:.92,bloom:[.35,.4,.9],
      cam:(t,p,cam)=>{cam.fov=56;cam.updateProjectionMatrix();cam.position.set(.25*Math.sin(t*.25),1.55,5.6-p);cam.lookAt(0,1.35,-3)}}
  }
}
var mkFloor=(g,c,c2)=>{for(let x=-8;x<8;x++)for(let z=-6;z<9;z++)zBox(g,.98,.04,.98,(x+z)&1?c:c2,x+.5,-.02,z+.5)};
var mkSignText=(g,text,bg,w,h,x,y,z)=>zSign(g,w,h,(q,W,H)=>{q.fillStyle=bg;q.fillRect(0,0,W,H);q.fillStyle="#fff";q.font=`bold ${Math.round(H*.55)}px sans-serif`;q.textAlign="center";q.textBaseline="middle";q.fillText(text,W/2,H/2)},x,y,z);
kt.bank={n:["البنك","Bank"],d:"inside a bank: money, saving, loans, investment, salary, finance",b:mkPlace((g,s)=>{
  s.background=new se.Color("#d9d2c2");mkFloor(g,"#e8e2d4","#c9bfa8");zBox(g,9,4,.1,"#e4dccb",0,2,-3.4);zBox(g,9,.5,.15,"#1d3a5f",0,3.1,-3.3);mkSignText(g,"البنك","#1d3a5f",1.8,.5,0,3.1,-3.2);
  for(let x of[-3.2,-1.1,1.1,3.2]){zCyl(g,.18,.2,3,"#f4f0e6",x*1.15,1.5,-2.9)}for(let x of[-2.1,0,2.1]){zBox(g,1.6,1,.6,Z_WOOD,x,.5,-2.4);zBox(g,1.7,.08,.7,"#f4f0e6",x,1.04,-2.4);zBox(g,1.4,.75,.04,"#9fd8ff",x,1.48,-2.4).material.transparent=!0;g.children.at(-1).material.opacity=.35;zBox(g,.34,.26,.05,Z_INK,x,1.25,-2.6)}
  let v=zGrp();zCyl(v,.75,.75,.15,"#9aa2b4",0,0,0,0,1.57);zTor(v,.55,.06,Z_GOLD,0,0,.1);for(let i=0;i<3;i++)zBox(v,1,.06,.06,Z_GOLD,0,0,.12,i*1.047);v.position.set(3.3,1.8,-3.2);g.add(v);
  for(let i=0;i<10;i++)zCyl(g,.09,.09,.03,Z_GOLD,-2.5+(i%2)*.02,1.1+i*.03,-2.2);return t=>{v.children[2].rotation.z=t*.4}})};
kt.airport={n:["المطار","Airport"],d:"an airport terminal with a plane outside the window: travel, leaving, arriving, trips, moving abroad",b:mkPlace((g,s)=>{
  s.background=new se.Color("#a9d4f5");mkFloor(g,"#d7dbe2","#c3c8d2");for(let x=-5;x<=5;x+=1.6)zBox(g,.08,4,.08,"#5a6474",x,2,-3.4);for(let y of[.1,1.6,3.2])zBox(g,11,.08,.08,"#5a6474",0,y,-3.4);
  zBox(g,30,.1,8,"#8d929c",0,-.1,-9);let p=zGrp();MK.plane(p);p.scale.setScalar(2.6);p.position.set(-1,-.3,-7);g.add(p);
  for(let[x,y]of[[-4,4],[2,4.6],[5,3.6]])for(let i=0;i<4;i++)zSph(g,.5,"#ffffff",x+i*.5,y+(i%2)*.2,-10);
  zBox(g,2.4,.8,.08,Z_INK,2.2,2.55,-3);zSign(g,2.3,.7,(q,W,H)=>{q.fillStyle="#10141c";q.fillRect(0,0,W,H);q.fillStyle="#ffd166";q.font="bold 17px sans-serif";["الرياض   ✈ 10:25","جدة   ✈ 11:40","دبي   ✈ 12:05"].forEach((t,i)=>{q.textAlign="right";q.fillText(t,W-12,22+i*24)})},2.2,2.55,-2.95);
  for(let i=0;i<4;i++){zBox(g,.55,.08,.5,"#2f4a7a",-3+i*.62,.5,-2.6);zBox(g,.55,.55,.07,"#2f4a7a",-3+i*.62,.82,-2.85);zCyl(g,.03,.03,.5,"#99a",-3+i*.62,.25,-2.6)}
  let b=zGrp();MK.suitcase(b);b.position.set(2.2,0,-1.6);g.add(b);return t=>{p.position.x=((t*.5+4)%14)-7;p.position.y=-.3+Math.max(0,p.position.x)*.25}})};
kt.gym={n:["النادي الرياضي","Gym"],d:"a gym with weights: sport, training, discipline, health, effort, the body",b:mkPlace((g,s)=>{
  s.background=new se.Color("#20242e");mkFloor(g,"#3a3f4c","#333845");zBox(g,9,4,.1,"#2b3040",0,2,-3.4);zBox(g,7,1.7,.05,"#9fc4e0",0,1.6,-3.33);mkSignText(g,"لا تستسلم","#d8413a",2.6,.55,0,3,-3.3);
  for(let y of[.55,1.05])for(let i=0;i<6;i++){let d=zGrp();MK.dumbbell(d);d.scale.setScalar(.45);d.position.set(-3.4+i*.6,y-.25,-2.8);g.add(d)}
  for(let y of[.5,1])zBox(g,3.8,.06,.4,"#667",-1.9,y,-2.8);let bar=zGrp();zCyl(bar,.04,.04,2.2,"#ccd",0,0,0,1.57);for(let x of[-.95,.95])zCyl(bar,.42,.42,.16,Z_INK,x,0,0,1.57);bar.position.set(2.2,1.2,-2.4);g.add(bar);
  for(let x of[1.3,3.1])zCyl(g,.05,.05,1.5,Z_RED,x,.75,-2.55);for(let i=0;i<3;i++)zSph(g,.3,[Z_BLU,Z_RED,Z_GOLD][i],2+i*.66,.3,-1.5);
  return t=>{bar.position.y=1.15+Math.sin(t*2)*.12}})};
kt.grove={n:["بستان النخيل","Palm grove"],d:"a date palm grove: farming, dates, patience, growth, blessings, the land",b:mkPlace((g,s)=>{
  s.background=new se.Color("#bfe0f2");s.fog=new se.Fog("#cfe6ee",14,45);zBox(g,60,.04,60,"#b98e58",0,-.04,-10);zBox(g,1.3,.02,30,"#d8bc88",0,0,-9);zBox(g,.35,.03,30,"#4aa8c8",-1.6,.01,-9);
  let sway=[];for(let i=0;i<34;i++){let side=i%2?1:-1,row=Math.floor(i/2),x=side*(2.3+(row%3)*1.5),z=1.5-row*1.1,pg=zGrp();zPalm(pg,0,0,1.6+((i*7)%5)*.14);pg.position.set(x,0,z);g.add(pg);sway.push(pg)}
  for(let i=0;i<60;i++)zCone(g,.08,.22,"#5a9a3a",((i*37)%80)/10-4,.1,((i*53)%90)/10-6);for(let i=0;i<3;i++)zCyl(g,.28,.2,.3,Z_WOOD,1.5+i*.45,.15,-1-i*.3);for(let i=0;i<30;i++)zSph(g,.06,"#7a3a18",1.5+(i%3)*.45+Math.sin(i)*.14,.33,-1-(i%3)*.3+Math.cos(i)*.14);
  return t=>sway.forEach((p,i)=>p.rotation.z=Math.sin(t*.9+i)*.018)})};
