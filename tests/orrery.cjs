// Exercise the real animation clock and inputs with a deterministic frame source.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const source=fs.readFileSync(path.resolve(__dirname,'../src/orrery.mjs'),'utf8').replace(/^import .+$/gm,'')
function exercise(useLite){
 const queue=new Map(),frames=[]
 let renderedCanvas,token=0,photo={style:{}},expanded=false,removed=false,hidden=false
 const surface=()=>({style:{},dataset:{},setAttribute(){},handlers:{},addEventListener(name,fn){this.handlers[name]=fn},remove(){removed=true}})
 const hit=surface(),stage={...surface(),getBoundingClientRect:()=>({width:1200,height:690}),closest:()=>expanded,querySelector:q=>q==='.orreryArt'?photo:hit,insertBefore(canvas){renderedCanvas=canvas}}
 const document={...surface(),get hidden(){return hidden},createElement:surface}
 const model={draw:opts=>frames.push(opts),dispose(){}}
 const ctx=vm.createContext({...surface(),performance,AbortController,document,innerWidth:1200,
  requestAnimationFrame:fn=>{queue.set(++token,fn);return token},cancelAnimationFrame:id=>queue.delete(id),
  matchMedia:()=>({matches:false}),clearTimeout(){},setTimeout(){},dialFace(){return {}},
  createOrrery(){if(useLite)throw Error('No WebGL');return model},liteDial(){return model}
 })
 ctx.window=ctx;vm.runInContext(source,ctx)
 let clock=0
 function advance(n=1,ms=40){for(let j=0;j<n;j++){clock+=ms;const callbacks=[...queue.values()];queue.clear();for(const fn of callbacks)fn(clock)}}
 const touch=(type,id,x,timeStamp,primary=true)=>hit.handlers[type]({
  pointerId:id,pointerType:'touch',isPrimary:primary,clientX:x,clientY:10,
  timeStamp,button:0,type
 })
 const sky=ctx.GXOrrery
 sky.mount(stage,false);advance(4)
 const start=frames.at(-1)
 assert.equal(renderedCanvas.style.visibility,'visible')
 assert.equal(renderedCanvas.style.opacity,'1')
 renderedCanvas.handlers.transitionend({target:renderedCanvas})
 assert.equal(photo.style.visibility,'hidden')
 assert.equal(renderedCanvas.dataset.renderer,useLite?'canvas':'webgl')
 assert.ok(Math.abs(start.cx/renderedCanvas.width-.737)<.002)
 advance(1500)
 const latest=()=>frames.at(-1)
 assert.ok(latest().turn-start.turn>Math.PI*2)
 for(let i=1;i<frames.length;i++)assert.ok(Math.abs(frames[i].turn-frames[i-1].turn)<.02)
 sky.pause(true);advance(2);let fixed=latest()
 advance(30);assert.equal(latest(),fixed);assert.equal(queue.size,0)
 hit.handlers.pointerdown({pointerId:2,clientX:55,clientY:30,button:0,timeStamp:0})
 hit.handlers.pointermove({pointerId:2,clientX:160,clientY:70,timeStamp:80})
 hit.handlers.pointerup({pointerId:2,timeStamp:100,type:'pointerup'})
 advance();assert.notEqual(latest().turn,fixed.turn)
 sky.zoom(1);advance();assert.ok(latest().r>start.r)
 sky.reset();advance();assert.equal(latest().turn,0);assert.equal(latest().r,start.r)
 touch('pointerdown',1,30,20)
 touch('pointerdown',2,90,25,false)
 touch('pointermove',2,120,40,false)
 advance()
 assert.equal(latest().r,start.r,'page pinch must not hijack native zoom')
 touch('pointercancel',1,30,55);advance()
 expanded=true;ctx.handlers.resize();advance();assert.ok(Math.abs(latest().cx/renderedCanvas.width-.5)<.016)
 const full=latest()
 touch('pointerdown',1,30,100)
 touch('pointerdown',2,90,104,false)
 touch('pointermove',2,120,124,false);advance()
 assert.equal(latest().r,full.r*1.5)
 assert.equal(latest().turn,full.turn,'two fingers should not rotate the globe')
 touch('pointermove',2,400,130,false);advance()
 assert.equal(latest().r,full.r*1.65,'zoom must stay in bounds')
 touch('pointerup',1,30,170)
 touch('lostpointercapture',1,30,180)
 touch('pointermove',2,440,192,false)
 touch('pointerup',2,440,208,false);advance()
 assert.notEqual(latest().turn,full.turn,'remaining finger can still rotate')
 for(const at of [300,550]){
  touch('pointerdown',4,51,at)
  touch('pointerup',4,51,at+52)
 }
 advance();assert.equal(latest().r,full.r);assert.equal(latest().turn,0)
 let prevented=false
 stage.handlers.wheel({deltaY:-20,deltaMode:0,preventDefault(){prevented=true}});advance()
 assert(prevented&&latest().r>full.r&&latest().r<full.r*1.12,'pointer wheel supports fine increments')
 stage.handlers.wheel({ctrlKey:true,deltaY:12,preventDefault(){assert.fail('native browser zoom blocked')}})
 hit.handlers.dblclick({preventDefault(){}});advance();assert.equal(latest().r,full.r)
 sky.pause(false);advance(5);assert.ok(latest().turn>0)
 const fullWidth=renderedCanvas.width
 advance(45,60)
 assert.ok(renderedCanvas.width<fullWidth,'sustained slow frames reduce render cost')
 assert.ok(Math.abs(latest().cx/renderedCanvas.width-.5)<.016)
 hidden=true;document.handlers.visibilitychange();advance(10);assert.equal(queue.size,0)
 hidden=false;document.handlers.visibilitychange();advance(5);assert.equal(queue.size,1)
 if(!useLite){
  renderedCanvas.handlers.webglcontextlost({preventDefault(){}})
  advance(3)
  assert.equal(renderedCanvas.dataset.renderer,'canvas')
  assert.equal(renderedCanvas.style.visibility,'visible')
 }
 sky.stop();assert.equal(queue.size,0);assert.ok(removed)
}
exercise(false);exercise(true)
console.log('PASS orrery: revolution, pinch/drag, reset, wheel, adaptive resolution, pause, framing, hidden tab, WebGL recovery and teardown in both modes')
