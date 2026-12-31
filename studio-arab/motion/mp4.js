// Non-fragmented ISO BMFF. One chunk per track, no reordered frames.
function packMovie(video,audio,avcc){
 const bytes=(...v)=>Uint8Array.of(...v),u16=n=>bytes(n>>8,n),u32=n=>bytes(n>>>24,n>>>16,n>>>8,n)
 const join=(...parts)=>{
 const result=new Uint8Array(parts.reduce((a,b)=>a+b.length,0));let offset=0
 for(const a of parts){result.set(a,offset);offset+=a.length}
 return result}
 const zero=n=>new Uint8Array(n),ascii=x=>new TextEncoder().encode(x)
 function atom(name,...data){return join(u32(8+data.reduce((a,b)=>a+b.length,0)),ascii(name),...data)}
 const full=(name,...data)=>atom(name,zero(4),...data)
 const matrix=join(u32(65536),zero(12),u32(65536),zero(12),u32(1<<30))
 const ftyp=atom('ftyp',ascii('isom'),u32(512),ascii('isomiso2avc1mp41'))
 const mvhd=full('mvhd',zero(8),u32(48000),u32(video.length*1600),u32(65536),u16(256),zero(10),matrix,zero(24),u32(3))
 const size=list=>list.reduce((sum,s)=>sum+s.data.length,0)
 function track(samples,isVideo,offset){
 const id=isVideo?1:2,delta=isVideo?1600:1024,w=isVideo?1080:0,h=isVideo?1920:0
 const duration=Math.min(samples.length*delta,video.length*1600)
 const tkhd=atom('tkhd',u32(7),zero(8),u32(id),zero(4),u32(duration),zero(12),u16(isVideo?0:256),zero(2),matrix,u32(w<<16),u32(h<<16))
 const mdhd=full('mdhd',zero(8),u32(48000),u32(duration),u16(0x55c4),zero(2))
 const hdlr=full('hdlr',zero(4),ascii(isVideo?'vide':'soun'),zero(13))
 const media=isVideo?atom('vmhd',u32(1),zero(8)):full('smhd',zero(4))
 const dinf=atom('dinf',full('dref',u32(1),atom('url ',u32(1))))
 const ref=join(zero(6),u16(1))
 // AAC-LC, 48 kHz stereo
 const entry=isVideo?atom('avc1',ref,zero(16),u16(w),u16(h),u32(72<<16),u32(72<<16),zero(4),u16(1),zero(32),u16(24),u16(65535),atom('avcC',avcc)):
 atom('mp4a',ref,zero(8),u16(2),u16(16),zero(4),u32(48000<<16),full('esds',bytes(3,25,0,2,0,4,17,64,21,0,0,0),u32(160000),u32(160000),bytes(5,2,17,144,6,1,2)))
 const table=fn=>{const b=new DataView(new ArrayBuffer(4*samples.length));samples.forEach((s,i)=>b.setUint32(i*4,fn(s)));return new Uint8Array(b.buffer)}
 const keys=samples.flatMap((s,i)=>s.key?[i+1]:[])
 const stbl=atom('stbl',full('stsd',u32(1),entry),full('stts',u32(1),u32(samples.length),u32(delta)),
 full('stsc',u32(1),u32(1),u32(samples.length),u32(1)),full('stsz',zero(4),u32(samples.length),table(s=>s.data.length)),
 full('stco',u32(1),u32(offset)),isVideo?full('stss',u32(keys.length),...keys.map(u32)):zero(0))
 return atom('trak',tkhd,atom('mdia',mdhd,hdlr,atom('minf',media,dinf,stbl)))
 }
 const offset=ftyp.length+8,total=size(video)+size(audio)+8
 if(total+offset>=2**32)throw Error('MP4 > 4 GB')
 const moov=atom('moov',mvhd,track(video,true,offset),track(audio,false,offset+size(video)))
 return new Blob([ftyp,u32(total),ascii('mdat'),...video.map(s=>s.data),...audio.map(s=>s.data),moov],{type:'video/mp4'})
}
async function encodeMP4(){
 const video=[],audio=[]
 let avcc,err
 function output(list){return (chunk,meta)=>{
 const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data)
 if(list===video&&meta?.decoderConfig?.description)avcc=new Uint8Array(meta.decoderConfig.description)
 if(list===video&&list.at(-1)?.time>=chunk.timestamp)err=Error('Frame order')
 list.push({data,key:chunk.type==='key',time:chunk.timestamp})
 }}
 const error=e=>{err=e}
 const ve=new VideoEncoder({output:output(video),error}),ae=new AudioEncoder({output:output(audio),error})
 try{
 ve.configure({codec:'avc1.420028',width:1080,height:1920,bitrate:10500000,framerate:30,latencyMode:'realtime',avc:{format:'avc'}})
 ae.configure({codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:160000})
 const mixdown=new OfflineAudioContext(2,frames*1600,48000)
 function add(buffer){const node=mixdown.createBufferSource();node.buffer=buffer;node.connect(mixdown.destination);node.start()}
 const pcm=effects(),fx=mixdown.createBuffer(1,pcm.length,48000);fx.copyToChannel(pcm,0);add(fx);if(voice)add(voice)
 const mix=await mixdown.startRendering()
 for(let j=0;j<mix.length;j+=1024){
 const data=new Float32Array(2048)
 for(let c=0;c<2;c++)data.set(mix.getChannelData(c).subarray(j,j+1024),1024*c)
 const block=new AudioData({format:'f32-planar',timestamp:Math.round(j*1e6/48000),sampleRate:48000,numberOfFrames:1024,numberOfChannels:2,data})
 ae.encode(block);block.close()
 if(ae.encodeQueueSize>64)await new Promise(r=>setTimeout(r,5))
 }
 await ae.flush()
 for(let n=0;n<frames;n++){
 if(err)throw err
 paint(n)
 const frame=new VideoFrame(screenCanvas,{timestamp:Math.round(n*1e6/30)})
 ve.encode(frame,{keyFrame:n%60===0});frame.close()
 status(tr('تصدير','Exporting')+' '+(n+1)+' / '+frames)
 if(n%4===0||ve.encodeQueueSize>5)await new Promise(r=>setTimeout(r,4))
 }
 await ve.flush()
 if(err)throw err
 if(!avcc||video.length!==frames||!audio.length)throw Error(tr('ملف غير مكتمل','Incomplete export'))
 return packMovie(video,audio,avcc)
 }finally{if(ve.state!=='closed')ve.close();if(ae.state!=='closed')ae.close()}
}
