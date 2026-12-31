// Runs only in the existing Talk to cartoon document.
;(()=>{
 const heading=document.querySelector('.wd-input-title')
 if(!heading||document.getElementById('motionChoice'))return
 const choice=document.createElement('button')
 choice.className='btn';choice.id='motionChoice';choice.type='button'
 heading.after(choice)
 const dialog=document.createElement('dialog'),back=document.createElement('button'),frame=document.createElement('iframe')
 dialog.style.cssText='padding:12px;border:1px solid #393B43;border-radius:18px;background:#0B0C0F;width:96vw;height:94dvh;max-width:96vw;max-height:94dvh;margin:auto'
 frame.style.cssText='display:block;width:100%;height:calc(100% - 48px);border:0;margin-top:6px'
 frame.title='Motion Studio'
 back.className='btn';back.id='motionBack';back.type='button'
 dialog.append(back,frame);document.body.append(dialog)
 let lang='ar'
 function labels(){
 lang=document.getElementById('wdLang')?.value==='en'?'en':'ar'
 choice.textContent=lang==='en'?'Style · Motion':'النمط · موشن Motion'
 back.textContent=lang==='en'?'Back to cartoon':'العودة إلى الكرتون'
 }
 labels()
 choice.onclick=async()=>{
 labels();window.WADH?.stop()
 dialog.showModal()
 if(frame.hasAttribute('srcdoc'))return
 frame.setAttribute('srcdoc','')
 try{
 const html=await window.__motionHTML(),query='<script>window.__motionQuery="?embedded=1&lang='+lang+'"<\/script>'
 frame.srcdoc=html.replace('<meta charset="utf-8">',()=>'<meta charset="utf-8">'+query)
 }catch(e){frame.removeAttribute('srcdoc');dialog.close();console.error('Motion',e)}
 }
 back.onclick=()=>dialog.close()
 dialog.onclose=()=>frame.contentWindow.postMessage({type:'motion-stop'},'*')
 const pending=new Set()
 addEventListener('message',e=>{
 const d=e.data
 if(e.source===parent){
 if(d?.type==='fx-lang'){labels();frame.contentWindow.postMessage({type:'motion-lang',lang},'*')}
 if(d?.type==='tpl-view'&&d.on&&dialog.open)dialog.close()
 if(d?.type==='fx-asr-res'&&pending.delete(d.id))frame.contentWindow.postMessage(d,'*')
 }else if(e.source===frame.contentWindow&&dialog.open&&d?.type==='fx-asr'&&typeof d.id==='string'&&d.id.startsWith('motion-')){
 pending.add(d.id);parent.postMessage(d,'*')
 }
 })
})()
