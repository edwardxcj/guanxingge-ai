import {dialFace} from './engraving.mjs'
import {createOrrery} from './metalwork.mjs'
import {liteDial} from './orrery-lite.mjs'

// Model and fallback use a common clock and camera. Reopening the home page
// shortly after a reading reuses the face texture and existing GPU context.
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
const TAU=Math.PI*2
const scaleSteps=[.68,.8,.9,1,1.12,1.26,1.43,1.65]
const scaleFor=v=>clamp(v,scaleSteps[0],scaleSteps[scaleSteps.length-1])
const span=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const canvasNode=()=>{
 const canvas=document.createElement('canvas')
 canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='display:block;position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1'
 return canvas
}
let cache,evict,live
function build(force2D=false){
 const face=cache?.face || dialFace((window.devicePixelRatio||1)>=2 && innerWidth>960?3072:2048)
 let canvas=canvasNode(),model,mode
 if(!force2D){
  try{
   model=createOrrery(canvas,face)
   mode='webgl'
  }catch{
   canvas=canvasNode()
  }
 }
 if(!model){model=liteDial(canvas,face);mode='canvas'}
 return {canvas,model,mode,face}
}
function enter(stage,paused){
 const hit=stage.querySelector('.orreryHit'),photo=stage.querySelector('.orreryArt')
 if(!hit)return
 clearTimeout(evict)
 let asset,alive=true,frame=0,visible=true,dirty=true,prevTime=0,time=0,drag=null
 let angle=0,pitch=0,velocity=0,zoom=1,targetZoom=1,frameCost=0,px=0,py=0,tx=0,ty=0
 let pinch=null,lastTap=null,slowFrames=0,resolution=1
 let width=0,height=0,centerX=0,centerY=0,radius=0,inspect=false,small=false,ratio=1
 const events=new AbortController()
 const on=(node,type,handler,opts={})=>node.addEventListener(type,handler,{...opts,signal:events.signal})
 function show(scene){
  asset=cache=scene
  if(photo){
   asset.canvas.style.visibility='hidden'
   asset.canvas.style.opacity='0'
   asset.canvas.style.transition=paused?'':'opacity .48s ease'
  }
  stage.insertBefore(scene.canvas,hit)
  scene.canvas.dataset.renderer=scene.mode
  scene.model.onTexture=invalidate
 }
 function recover(){
  if(!alive||asset?.mode!=='webgl')return
  const old=asset
  old.canvas.remove()
  old.model.dispose()
  if(photo)photo.style.visibility='visible'
  try{show(build(true));measure()}
  catch(err){still(err)}
 }
 function still(err){
  if(photo)photo.style.visibility='visible'
  asset?.canvas.remove()
  if(asset?.mode==='canvas')asset.model.dispose()
  cache=asset=null
  width=height=radius=0
  console.warn('当前设备无法绘制星仪，已保留静态画面。',err)
 }
 function initialize(){
  try {
   show(cache||build())
   if(asset.mode==='webgl')on(asset.canvas,'webglcontextlost',e=>{e.preventDefault();recover()})
   measure()
  }catch(err){
   if(asset?.mode==='webgl')recover()
   else still(err)
  }
 }
 const active=()=>alive && visible && !document.hidden && width>0 && height>0
 function request(){if(!frame&&active())frame=requestAnimationFrame(tick)}
 function invalidate(){dirty=true;request()}
 function visibility(){
  if(!active()){cancelAnimationFrame(frame);frame=prevTime=velocity=0;cancelTouches()}
  else invalidate()
 }
 function measure(){
  if(!alive||!asset)return
  const rect=stage.getBoundingClientRect()
  if(!rect.width||!rect.height){width=height=radius=0;visibility();return}
  const w=rect.width,h=rect.height
  const wasInspecting=inspect
  inspect=!!stage.closest('.isViewing')
  if(wasInspecting!==inspect){cancelTouches();velocity=0}
  small=!!window.matchMedia?.("(max-aspect-ratio:1/1),(max-width:539px)").matches
  const budget=asset.mode==='webgl' ? (small?1350000:2850000) : (small?980000:2080000)
  ratio=Math.min(Math.max(asset.mode==='webgl'?1.35:1,window.devicePixelRatio||1),2,Math.sqrt(budget/(w*h)),2800/w,2240/h)*resolution
  width=Math.round(w*ratio);height=Math.round(h*ratio)
  // ResizeObserver and the window resize event can fire for the same change.
  if(asset.canvas.width!==width||asset.canvas.height!==height){
   if(asset.model.resize)asset.model.resize(width,height)
   else {asset.canvas.width=width;asset.canvas.height=height}
  }
  if(inspect){
   centerX=width*.502;centerY=height*.499
   radius=Math.min(width*.438,height*.438)
  }else if(small){
   centerX=width*.553;centerY=height*.605
   radius=Math.min(width*.80,height*.695)
  }else{
   centerX=width*.737;centerY=height*.604
   radius=Math.min(width*.472,height*.886)
  }
  visibility()
 }
 function tick(now){
  frame=0
  if(!active()||!asset)return
  const cap=drag||zoom!==targetZoom?14:(asset.mode==='canvas'||small||frameCost>20?30:14)
  if(prevTime&&!dirty&&now-prevTime<cap){request();return}
  const dt=prevTime?Math.min(.075,(now-prevTime)*.001):0
  prevTime=now
  if(!paused&&!drag){
   time+=dt
   angle+=velocity*dt
   velocity*=Math.exp(-3.8*dt)
  }
  const ease=1-Math.exp(-dt*12)
  zoom=paused||pinch?targetZoom:zoom+(targetZoom-zoom)*ease
  if(Math.abs(zoom-targetZoom)<.0004)zoom=targetZoom
  if(!paused){px+=(tx-px)*ease;py+=(ty-py)*ease}
  const tilt=clamp((inspect ? .91 : small ? .81 : .934)+pitch+.034*Math.sin(.34*time)+py*.052,.24,1.39)
  const roll=.36+.024*Math.sin(.235*time)+px*.049
  const turn=angle+time*.114
  const t0=performance.now()
  try{
   asset.model.draw({cx:centerX,cy:centerY,r:radius*zoom,time,turn,tilt,roll})
  }catch(err){
   if(asset.mode==='webgl'){recover();return}
   still(err)
   return
  }
  frameCost=frameCost*.92+(performance.now()-t0)*.08
  if(photo&&asset.canvas.style.visibility==='hidden'){
   asset.canvas.style.visibility='visible';asset.canvas.style.opacity='1'
   // Keep the cover behind the canvas until its first frame has faded in.
   if(!asset.canvas.style.transition)photo.style.visibility='hidden'
   else on(asset.canvas,'transitionend',e=>{if(alive&&e.target===asset.canvas&&asset.canvas.style.visibility==='visible')photo.style.visibility='hidden'},{once:true})
  }
  dirty=false
  // Long-running low frame rates are usually GPU stalls, which render()
  // timing alone cannot measure. Adapt only after a sustained slow interval.
  if(!drag&&!paused&&active()&&dt>.046)slowFrames++
  else slowFrames=Math.max(0,slowFrames-2)
  if(slowFrames>=32&&resolution>.75&&width*height>380000){
   slowFrames=0;resolution*=.86;measure()
  }
  if((!paused&&!drag) || zoom!==targetZoom)request()
  else prevTime=0
 }
 function cancelTouches(){
  drag=pinch=lastTap=null
  hit.style.cursor='grab'
 }
 function begin(e){
  if(!radius||pinch||e.button!==0)return
  const touch=e.pointerType==='touch'
  const next={id:e.pointerId,x:e.clientX,y:e.clientY,at:e.timeStamp,
   touch,start:e.timeStamp,travel:0}
  if(drag){
   // Preserve browser page zoom and vertical scroll outside fullscreen.
   if(!inspect||!drag.touch||!touch||drag.id===e.pointerId)return
   pinch={other:next,initial:Math.max(8,span(drag,next)),scale:zoom}
   targetZoom=zoom;lastTap=null
  }else{
   if(e.isPrimary===false)return
   drag=next
  }
  velocity=0;hit.style.cursor='grabbing'
  try{hit.setPointerCapture(e.pointerId)}catch{}
 }
 function move(e){
  if(pinch){
   const p=e.pointerId===drag.id?drag:e.pointerId===pinch.other.id?pinch.other:null
   if(!p)return
   p.x=e.clientX;p.y=e.clientY
   zoom=targetZoom=scaleFor(pinch.scale*span(drag,pinch.other)/pinch.initial)
   invalidate()
   return
  }
  if(!drag||drag.id!==e.pointerId)return
  drag.travel+=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)
  const a=(e.clientX-drag.x)*2.75*ratio/(radius*zoom)
  const dt=Math.max(8,e.timeStamp-drag.at)
  angle+=a
  pitch=clamp(pitch+(e.clientY-drag.y)*ratio/(radius*zoom),-.7,.31)
  velocity=clamp(velocity*.3+a*700/dt,-4,4)
  drag.x=e.clientX;drag.y=e.clientY;drag.at=e.timeStamp
  invalidate()
 }
 function release(e){
  if(pinch){
   if(e.pointerId!==drag.id&&e.pointerId!==pinch.other.id)return
   const remaining=drag.id===e.pointerId?pinch.other:drag
   drag={...remaining,at:e.timeStamp,travel:Infinity}
   pinch=null;velocity=0;invalidate()
   return
  }
  if(!drag||e.pointerId!==drag.id)return
  if(inspect&&drag.touch&&e.type==='pointerup'&&drag.travel<10&&e.timeStamp-drag.start<270){
   if(lastTap&&e.timeStamp-lastTap.at<340&&span(lastTap,drag)<30){reset();return}
   lastTap={x:drag.x,y:drag.y,at:e.timeStamp}
  }else lastTap=null
  if(paused||e.type!=='pointerup'||e.timeStamp-drag.at>110)velocity=0
  drag=null;hit.style.cursor='grab';invalidate()
 }
 function magnify(n){
  if(!n||pinch)return
  const levels=n>0?scaleSteps:[...scaleSteps].reverse()
  targetZoom=levels.find(k=>(k-targetZoom)*Math.sign(n)>.0001)??levels[levels.length-1]
  invalidate()
 }
 function reset(){
  angle=pitch=time=velocity=px=py=tx=ty=prevTime=0;targetZoom=1;cancelTouches();invalidate()
 }
 function key(e){
  if(e.altKey||e.ctrlKey||e.metaKey)return
  const step=e.shiftKey ? .35 : .14
  switch(e.key){
   case 'ArrowRight':angle+=step;break
   case 'ArrowLeft':angle-=step;break
   case 'ArrowUp':pitch=Math.max(-.7,pitch-step);break
   case 'ArrowDown':pitch=Math.min(.31,pitch+step);break
   case '+':case '=':magnify(1);break
   case '-':magnify(-1);break
   case '0':case 'Home':reset();break
   default:return
  }
  velocity=0;e.preventDefault();invalidate()
 }
 on(hit,'pointerdown',begin);on(hit,'pointermove',move)
 for(const type of ['pointerup','pointercancel','lostpointercapture'])on(hit,type,release)
 on(hit,'keydown',key)
 on(hit,'click',e=>{if(!e.detail){angle+=TAU/12;invalidate()}})
 on(hit,'dblclick',e=>{if(inspect){e.preventDefault();reset()}})
 on(stage,'pointermove',e=>{
  if(paused||drag||e.pointerType==='touch')return
  const b=stage.getBoundingClientRect()
  tx=(e.clientX-b.left)*2/b.width-1;ty=1-(e.clientY-b.top)*2/b.height
 })
 on(stage,'pointerleave',()=>{tx=ty=0})
 on(stage,'wheel',e=>{
  if(!inspect||e.ctrlKey||pinch||!e.deltaY)return
  e.preventDefault()
  const amount=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?120:1)
  targetZoom=scaleFor(targetZoom*Math.exp(-clamp(amount,-120,120)*.0014))
  invalidate()
 },{passive:false})
 on(window,'resize',measure,{passive:true})
 on(document,'visibilitychange',visibility)
 const ro=window.ResizeObserver?new ResizeObserver(measure):null
 const io=window.IntersectionObserver?new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visibility()}):null
 ro?.observe(stage);io?.observe(stage)
 const startup=requestAnimationFrame(initialize)
 function stop(){
  alive=false;cancelAnimationFrame(startup);cancelAnimationFrame(frame)
  if(asset)asset.model.onTexture=null
  events.abort();ro?.disconnect();io?.disconnect();asset?.canvas.remove()
  if(photo)photo.style.visibility=''
  evict=setTimeout(()=>{cache?.model.dispose();cache=null},20000)
 }
 return {stop,reset,zoom:magnify,pause(v){paused=!!v;velocity=prevTime=0;invalidate()}}
}
window.GXOrrery={
 mount(stage,paused){live?.stop();live=stage?enter(stage,!!paused):null},
 stop(){live?.stop();live=null},
 pause(v){live?.pause(v)},
 zoom(n){live?.zoom(n)},
 reset(){live?.reset()}
}
