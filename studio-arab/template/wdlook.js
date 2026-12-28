/* Surface treatment for the sets, kept cheap: grain from one texture read, corner occlusion, fresnel rim, warmer skin
   and fog. No bump or roughness maps, no extra light: they doubled the time of a frame. Slow devices drop bloom and
   shadows while previewing; the export always keeps them. */
var mkNoiseTx=null;
function mkNoise(){
  if(mkNoiseTx)return mkNoiseTx;
  let n=256,cv=document.createElement("canvas");cv.width=cv.height=n;let q=cv.getContext("2d"),img=q.createImageData(n,n),seed=7,
      rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,grid=[8,16,32,64].map(s=>({s,v:Array.from({length:s*s},rnd)}));
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let v=0,a=.5,sum=0;
    for(let{s,v:g}of grid){let fx=x/n*s,fy=y/n*s,i=Math.floor(fx),j=Math.floor(fy),u=fx-i,w=fy-j,at=(p,r)=>g[(r%s)*s+(p%s)];u=u*u*(3-2*u);w=w*w*(3-2*w);
      v+=a*((at(i,j)*(1-u)+at(i+1,j)*u)*(1-w)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*w);sum+=a;a*=.6}
    let c=Math.round(150+105*(v/sum)),o=(y*n+x)*4;img.data[o]=img.data[o+1]=img.data[o+2]=c;img.data[o+3]=255}
  q.putImageData(img,0,0);
  let t=new se.CanvasTexture(cv);t.wrapS=t.wrapT=se.RepeatWrapping;return mkNoiseTx=t
}
var mkGLSL=`
varying vec3 vMkW;
uniform sampler2D mkTex;`;
function mkSurface(m,person){
  if(!m||!m.isMeshStandardMaterial||m.userData.mkLook)return;
  m.userData.mkLook=!0;
  /* only a hook set on this material: the inherited no-op would give every material its own program to compile */
  let prev=Object.prototype.hasOwnProperty.call(m,"onBeforeCompile")?m.onBeforeCompile:null;
  m.onBeforeCompile=(sh,r)=>{
    prev?.call(m,sh,r);
    sh.uniforms.mkTex={value:mkNoise()};
    sh.vertexShader="varying vec3 vMkW;\n"+sh.vertexShader.replace("#include <fog_vertex>",`#include <fog_vertex>
      vec4 mkP=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      mkP=instanceMatrix*mkP;
      #endif
      vMkW=(modelMatrix*mkP).xyz;`);
    let body=person?`
      float mkF=pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),3.);
      totalEmissiveRadiance+=vec3(1.,.86,.66)*mkF*.12;
      /* light bleeding through skin: only on warm skin colours */
      float mkS=smoothstep(.04,.16,diffuseColor.r-diffuseColor.b)*step(diffuseColor.b,diffuseColor.g);
      totalEmissiveRadiance+=diffuseColor.rgb*vec3(.16,.04,.015)*mkS*(.35+mkF);`:`
      float mkF=pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),4.);
      totalEmissiveRadiance+=vec3(.75,.82,1.)*mkF*.07;`;
    let tint=person?"":`
      diffuseColor.rgb*=.5+.66*texture2D(mkTex,vec2(vMkW.x+vMkW.z,vMkW.y+vMkW.z*.7)*.42).r;
      /* occlusion where walls and objects meet the floor */
      vec3 mkUp=inverseTransformDirection(normal,viewMatrix);
      diffuseColor.rgb*=mix(1.,mix(.62,1.,smoothstep(0.,.75,vMkW.y)),1.-smoothstep(.5,.9,abs(mkUp.y)));`;
    sh.fragmentShader=mkGLSL+"\n"+sh.fragmentShader.replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>"+tint+body)
  };
  m.customProgramCacheKey=()=>"mk"+(person?"p":"s")+(prev?"x"+m.uuid:"");
  m.needsUpdate=!0
}
var mkWarm=[],mkSlow=0,mkTimes=[],mkLast=null;
function mkDress(c){
  if(mkLast!==c){
    mkLast=c;
    /* keep the render buffers of only the last few sets: every extra set held its own bloom and shadow textures */
    mkWarm=[c,...mkWarm.filter(x=>x!==c)];
    for(let old of mkWarm.splice(3)){old.comp?.dispose?.();old.bloom?.dispose?.();old.scene.traverse(q=>{q.isLight&&q.shadow?.map&&(q.shadow.map.dispose(),q.shadow.map=null)})}
  }
  mkTier(c);
  if(c.mkSeen===c.scene.children.length&&c.mkGe===Ge&&c.mkCast===Object.values(it).filter(v=>v.c).length)return;
  c.mkSeen=c.scene.children.length;c.mkGe=Ge;c.mkCast=Object.values(it).filter(v=>v.c).length;
  let people=new Set;
  for(let o of[c.man,Ge&&Ge.obj,...Object.values(it).map(v=>v.c&&v.c.obj)])o&&o.traverse(q=>q.isMesh&&people.add(q));
  c.scene.traverse(q=>{
    if(!q.isMesh)return;
    for(let m of[].concat(q.material))mkSurface(m,people.has(q))
  });
  if(c.mkDone)return;c.mkDone=!0;
  if(!c.scene.fog&&c.scene.background?.isColor)c.scene.fog=new se.FogExp2(c.scene.background.getHex(),.014);
}
/* preview frames that keep taking too long switch bloom and shadows off; the export (its own canvas size) never does */
function mkTier(c){
  let low=!!mkSlow&&tt.getSize(new se.Vector2).x<=540;
  c.bloom&&(c.bloom.enabled=!low);
  tt.shadowMap.enabled===!!low&&(tt.shadowMap.enabled=!low,c.scene.traverse(q=>{q.material&&[].concat(q.material).forEach(m=>m.needsUpdate=!0)}))
}
var mkPrevT=0,mkMeterN=0;
/* called once per played frame: at most 30 a second, and it notes when the device cannot keep up */
function mkPace(){
  let now=performance.now(),dt=now-mkPrevT;
  if(dt<32)return!1;
  if(dt<500){mkTimes.push(dt);if(mkTimes.length>=30){mkTimes.sort((a,b)=>a-b);mkTimes[15]>55&&(mkSlow=1);mkTimes=[]}}
  mkPrevT=now;return!0
}
