'use strict'
;(() => {
 const portfolio=new URL(location.href).searchParams.get('www')==='1'
  ? 'https://www.changjianxiong.com'
  : 'https://changjianxiong.com'
 header()
 app.innerHTML=GXHome.hero()
 GXHome.start()

 if(window.parent===window)return
 window.addEventListener('message',event=>{
  if(event.source!==window.parent||event.origin!==portfolio)return
  const data=event.data
  if(data?.type==='preview-playback'&&typeof data.playing==='boolean'){
   GXHome.setPaused(!data.playing)
  }
 })

 // The orrery creates its canvas on the first frame and draws on the second.
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if($('.orreryStage canvas')?.width>1){
   window.parent.postMessage({type:'preview-ready',id:'star-pavilion'},portfolio)
  }
 }))
})()
