'use strict'
// The reference frames are 1672 by 941. Keep the plate and its painted
// details in the same coordinates even when the page changes aspect ratio.
window.GXPrints=(()=>{
 let scene=null
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
 function mount(stage,paused){
  scene?.stop()
  const sheet=stage.querySelector('.printSheet'),hit=stage.querySelector('.orreryHit')
  if(!sheet||!hit||!stage.closest)return
  const root=stage.closest('.themeHero'),paper=GXEditions.id==='paper'
  const art=paper?GXFilament.mount(sheet):GXScarlet.mount(sheet.querySelector('.cinnabar'))
  const abort=new AbortController(), touches=new Map()
  const on=(el,name,fn,opts={})=>el.addEventListener(name,fn,{...opts,signal:abort.signal})
  const compact=matchMedia('(max-aspect-ratio:1/1),(max-width:539px)')
  let live=true,inView=true,last=0,t=0,request=0,yaw=0,pitch=0,zoom=1
  let pointer=null,focused=null,origin=null,goal=null,full=false,dirty=true
  const astro=root.querySelector('[data-act="go:astro"]')
  function wake(){
   if(live&&inView&&!document.hidden&&!request)request=requestAnimationFrame(render)
  }
  function measure(){
   dirty=true
   wake()
  }
  function layout(){
   const w=stage.clientWidth,h=stage.clientHeight
   if(!w||!h)return
   full=root.classList.contains('isViewing')
   const mobile=compact.matches
   const ax=paper?1168:1069,ay=paper?486:383
   let x=w*ax/1672,y=h*ay/941
   let scale=Math.max(w/1672,Math.min(h/941,w/(paper?1300:1450)))
   if(!mobile&&!full){
    const inset=clamp((1.77-w/h)*.101,0,.052)
    x+=w*inset
    if(!paper&&inset>.01)y-=h*inset*.39
   }
   if(mobile){
    scale=paper?Math.min(w/760,h/690):Math.min(w/935,h/763)
    x=w*(paper ? .592 : .645)
    y=h*(paper ? .506 : .512)
   }
   if(full){
    x=w*(mobile ? .50 : paper ? .622 : .60)
    y=h*.5
    scale=mobile?Math.min(w/(paper?636:831),h/780):Math.max(w/1600,h/1030)
   }
   scale*=zoom
   const width=1672*scale,height=941*scale
   const left=x-ax*scale,top=y-ay*scale
   Object.assign(sheet.style,{width:width+'px',height:height+'px',left:left+'px',top:top+'px'})
   if(!full&&!mobile){
    sheet.style.setProperty('--wash-amount',clamp((width/w-1.025)*500,0,100)+'%')
    sheet.style.setProperty('--margin-start',Math.max(0,(w*.108-left)/width*100)+'%')
    sheet.style.setProperty('--margin-end',Math.max(0,(w*.246-left)/width*100)+'%')
   }
   // Feather only exposed edges. At the original aspect ratio the plate
   // reaches every edge at full contrast.
   for(const [side,space] of Object.entries({l:left,r:w-left-width,t:top,b:h-top-height})){
    sheet.style.setProperty('--fade-'+side,space>1?'11%':'0%')
   }
   if(!paper||mobile||full){goal=origin=null;return}
   const label=(pointer||focused||astro).querySelector('.portalName').getBoundingClientRect()
   const bounds=stage.getBoundingClientRect()
   goal={
    x:(label.right+clamp(w*.0125,10,27)-bounds.left-left)/scale,
    y:(label.top+label.height*.5-bounds.top-top)/scale
   }
   if(!origin||paused||Math.abs(origin.x-goal.x)>400)origin={...goal}
  }
  function render(now){
   request=0
   if(!live||!inView||document.hidden)return
   if(!dirty&&last&&now-last<30){wake();return}
   const dt=last?clamp((now-last)*.001,0,.065):0
   last=now
   if(!paused)t+=dt
   if(dirty){layout();dirty=false}
   if(goal){
    const amount=1-Math.exp(-17*dt)
    for(const k of ['x','y'])origin[k]+=(goal[k]-origin[k])*amount
   }
   art.draw(t,yaw,pitch,origin)
   if(!paused)wake()
  }
  function rotate(dx,dy){
   yaw+=dx
   pitch=clamp(pitch+dy,-.8,.8)
   wake()
  }
  function magnify(factor){
   zoom=clamp(zoom*factor,.75,full?2.4:1.43)
   origin=null
   measure()
  }
  function reset(){
   zoom=1;yaw=pitch=t=0;origin=null
   measure()
  }
  if(paper)for(const el of root.querySelectorAll('.portal')){
   on(el,'pointerenter',e=>{if(e.pointerType!=='touch'){pointer=el;measure()}})
   on(el,'pointerleave',()=>{pointer=null;measure()})
   on(el,'focus',()=>{focused=el;measure()})
   on(el,'blur',()=>{focused=null;measure()})
  }
  const distance=()=>{
   const [a,b]=touches.values()
   return b?Math.hypot(a.x-b.x,a.y-b.y):0
  }
  let tap=0
  on(hit,'pointerdown',e=>{
   if(e.button!==0||touches.size>=2)return
   hit.setPointerCapture(e.pointerId)
   touches.set(e.pointerId,{x:e.clientX,y:e.clientY,moved:0})
   if(touches.size>1)for(const p of touches.values())p.moved=100
  })
  on(hit,'pointermove',e=>{
   const p=touches.get(e.pointerId)
   if(!p)return
   const d=distance(),dx=e.clientX-p.x,dy=e.clientY-p.y
   p.x=e.clientX;p.y=e.clientY;p.moved+=Math.abs(dx)+Math.abs(dy)
   if(touches.size===1)rotate(dx*5.4/stage.clientWidth,dy*2.3/stage.clientHeight)
   else if(full&&d>4)magnify(distance()/d)
  })
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])on(hit,ev,e=>{
   const p=touches.get(e.pointerId)
   if(ev==='pointerup'&&p&&p.moved<6&&e.pointerType==='touch'){
    if(tap&&e.timeStamp-tap<330){reset();tap=0}else tap=e.timeStamp
   }
   touches.delete(e.pointerId)
  })
  on(hit,'wheel',e=>{
   if(!full||e.ctrlKey)return
   e.preventDefault()
   magnify(Math.exp(clamp(-e.deltaY*.002,-.18,.18)))
  },{passive:false})
  on(hit,'dblclick',reset)
  on(hit,'keydown',e=>{
   const keys={ArrowLeft:()=>rotate(-.22,0),ArrowRight:()=>rotate(.22,0),
    ArrowUp:()=>rotate(0,-.12),ArrowDown:()=>rotate(0,.12),
    '+':()=>magnify(1.14),'=':()=>magnify(1.14),'-':()=>magnify(1/1.14),Home:reset}
   if(Object.hasOwn(keys,e.key)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();keys[e.key]()}
  })
  function resize(){
   if(full!==root.classList.contains('isViewing')&&zoom>1.43)zoom=1.43
   origin=null
   measure()
  }
  on(window,'resize',resize)
  on(document,'visibilitychange',()=>{last=0;wake()})
  if(document.fonts)on(document.fonts,'loadingdone',resize)
  let observer,visible
  if(window.ResizeObserver){
   observer=new ResizeObserver(resize)
   observer.observe(stage)
   if(paper)for(const label of root.querySelectorAll('.portalName'))observer.observe(label)
  }
  if(window.IntersectionObserver){
   visible=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;last=0;wake()})
   visible.observe(stage)
  }
  scene={
   zoom:n=>magnify(1.15**n),reset,
   pause:value=>{paused=value;last=0;measure()},
   stop(){
    live=false
    abort.abort()
    observer?.disconnect()
    visible?.disconnect()
    cancelAnimationFrame(request)
    art.dispose()
   }
  }
  wake()
 }
 return {mount,pause:v=>scene?.pause(v),zoom:n=>scene?.zoom(n),reset:()=>scene?.reset(),stop(){scene?.stop();scene=null}}
})()
