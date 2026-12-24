'use strict'
// One persistent instrument per visit. Changing the viewport keeps the
// renderer, the user's rotation and the current playback state intact.
const GXHome=(()=>{
 let paused=document.documentElement?.dataset?.preview==='portfolio'||!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 let viewing=false, opener=null, instrument=null
 const control=(action,label,shape)=>'<button type="button" aria-label="'+label+'" title="'+label+'" data-act="'+action+'">'+vector(glyph[shape])+'</button>'
 function head(){
  return '<div class="frontHead">'+go('home',GXMarks.word(),'','wordmark')+
   '<div class="utilities">'+go('bazi','八字排盘','','headBazi')+GXMarks.records()+soundButton()+GXLocale.switcher()+GXEditions.button()+'</div></div>'
 }
 function tools(){
  return '<nav class="portals" aria-label="六类工具">'+toolList.map(([id,label])=>
   '<button type="button" class="portal" aria-label="'+label+'" data-act="go:'+id+'">'+GXMarks.plate(id)+'<span class="portalName">'+label+'</span><i aria-hidden="true"></i></button>'
  ).join('')+'</nav>'
 }
 function hero(){
  const art=GXEditions.id==='onyx'?'<div class="orreryArt" aria-hidden="true"></div>':
   '<div class="printSheet" aria-hidden="true">'+(GXEditions.id==='lacquer'?'<div class="cinnabar"></div>':'')+'</div>'
  const stage='<div class="orreryStage">'+art+'<button type="button" class="orreryHit" aria-label="旋转'+GXEditions.instrument+'"></button></div>'
  const bar='<div class="orreryBar" role="group" aria-label="星仪控制">'+control('orbitIn','放大星仪','plus')+
   control('orbitOut','缩小星仪','minus')+control('orbitReset','星仪复位','back')+
   control('scenePause',paused?'继续自转':'暂停自转',paused?'play':'pause')+
   control('orbitView','全屏观赏','full')+'</div>'
  const guide='<span class="orbitGuide" aria-hidden="true"><span>双击复位</span><i></i><span>双指或滚轮缩放</span></span>'
  const exit=btn('orbitExit',vector(glyph.close)+'退出观赏','','orreryExit')
  return '<section class="themeHero"><h1 class="artTitle">'+GXEditions.title+'</h1>'+tools()+
   '<div class="readLinks">'+go('ai',GXMarks.orbit+'<span>联合解盘</span>','','jointLink')+go('bazi','八字排盘','','baziLink')+'</div>'+
   '<div class="orreryView" aria-label="'+GXEditions.instrument+'">'+stage+bar+guide+exit+'</div></section>'+
   '<div class="wrap homeAlmanac"><button class="stamp" data-act="sky" title="查看今日天象">'+calendar()+'</button>'+btn('orbitView',vector(glyph.full)+'全屏观赏','','starAccess')+'</div>'
 }
 function setView(open,trigger){
  if(viewing===open)return
  const hero=$('.themeHero'),view=$('.orreryView')
  if(!hero||!view)return
  viewing=open
  document.documentElement.classList.toggle('orreryOpen',open)
  hero.classList.toggle('isViewing',open)
  if(open){
   opener=trigger
   view.setAttribute('role','dialog')
   view.setAttribute('aria-modal','true')
   $('.orreryExit').focus({preventScroll:true})
  }else{
   view.removeAttribute('role')
   view.removeAttribute('aria-modal')
   opener?.focus({preventScroll:true})
   opener=null
  }
  // A wide display can have identical hero and viewport dimensions.
  // Notify the camera even when the ResizeObserver has nothing to report.
  window.dispatchEvent(new Event('resize'))
 }
 document.addEventListener('keydown',e=>{
  if(viewing&&e.key==='Tab'){
   const first=$('.orreryHit'),last=$('.orreryExit')
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus({preventScroll:true})}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus({preventScroll:true})}
  }
  if(viewing && e.key==='Escape'){
   e.preventDefault()
   setView(false)
  }
 })
 function start(){
  const stage=$('.orreryStage')
  instrument=GXEditions.id==='onyx'?window.GXOrrery:window.GXPrints
  if(stage?.querySelector)instrument?.mount(stage,paused)
 }
 function stop(){
  if(viewing){opener=null;setView(false)}
  instrument?.stop()
  instrument=null
 }
 function setPaused(value,button=$('[data-act="scenePause"]')){
  if(paused===value)return
  paused=value
  instrument?.pause(paused)
  if(!button)return
  const label=paused?'继续自转':'暂停自转'
  button.setAttribute('aria-label',label)
  button.title=label
  button.innerHTML=vector(glyph[paused?'play':'pause'])
 }
 function act(action,button){
  if(page!=='home')return false
  switch(action){
   case 'orbitIn':instrument?.zoom(1);break
   case 'orbitOut':instrument?.zoom(-1);break
   case 'orbitReset':instrument?.reset();break
   case 'orbitView':setView(true,button);break
   case 'orbitExit':setView(false);break
   case 'scenePause':setPaused(!paused,button);break
   default:return false
  }
  return true
 }
 return {header:head,hero,start,stop,act,setPaused}
})()
