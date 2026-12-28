/* Surface and light treatment for the sets: procedural grain, bump and roughness maps, soft corner occlusion,
   fresnel rim, warmer skin, fog, stronger emissive glow. Floor reflections are left out on purpose. */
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
  let t=new se.CanvasTexture(cv);t.wrapS=t.wrapT=se.RepeatWrapping;t.repeat.set(3,3);return mkNoiseTx=t
}
var mkGLSL=`
varying vec3 vMkW;
float mkH(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float mkN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(mkH(i),mkH(i+vec3(1,0,0)),f.x),mix(mkH(i+vec3(0,1,0)),mkH(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(mkH(i+vec3(0,0,1)),mkH(i+vec3(1,0,1)),f.x),mix(mkH(i+vec3(0,1,1)),mkH(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
function mkSurface(m,person){
  if(!m||!m.isMeshStandardMaterial||m.userData.mkLook)return;
  m.userData.mkLook=!0;
  let solid=!m.transparent&&!person;
  if(solid){m.bumpMap||(m.bumpMap=mkNoise(),m.bumpScale=1.4);m.roughnessMap||(m.roughnessMap=mkNoise(),m.roughness=Math.min(1,m.roughness*1.15))}
  let prev=m.onBeforeCompile;
  m.onBeforeCompile=(sh,r)=>{
    prev?.call(m,sh,r);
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
      diffuseColor.rgb*=.86+.2*mkN(vMkW*2.3)+.1*mkN(vMkW*11.);
      /* occlusion where walls and objects meet the floor */
      vec3 mkUp=inverseTransformDirection(normal,viewMatrix);
      diffuseColor.rgb*=mix(1.,mix(.62,1.,smoothstep(0.,.75,vMkW.y)),1.-smoothstep(.5,.9,abs(mkUp.y)));`;
    sh.fragmentShader=mkGLSL+"\n"+sh.fragmentShader.replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>"+tint+body)
  };
  m.customProgramCacheKey=()=>"mk"+(person?"p":"s")+(prev?"x"+m.uuid:"");
  m.needsUpdate=!0
}
function mkDress(c){
  let people=new Set;
  for(let o of[c.man,Ge&&Ge.obj,...Object.values(it).map(v=>v.c&&v.c.obj)])o&&o.traverse(q=>q.isMesh&&people.add(q));
  c.scene.traverse(q=>{
    if(!q.isMesh)return;
    for(let m of[].concat(q.material))mkSurface(m,people.has(q))
  });
  if(c.mkDone)return;c.mkDone=!0;
  if(!c.scene.fog&&c.scene.background?.isColor)c.scene.fog=new se.FogExp2(c.scene.background.getHex(),.014);
  let sun=!1;c.scene.traverse(q=>{q.isDirectionalLight&&q.castShadow&&(sun=!0)});
  if(!sun){let d=new se.DirectionalLight("#fff0dc",.7);d.position.set(-4,6,4);d.castShadow=!0;d.shadow.mapSize.set(1024,1024);Object.assign(d.shadow.camera,{left:-6,right:6,top:6,bottom:-6,far:25});d.shadow.bias=-.0004;c.scene.add(d)}
  c.bloom&&(c.bloom.strength=Math.max(c.bloom.strength,.22),c.bloom.threshold=Math.max(c.bloom.threshold,1.7))
}
