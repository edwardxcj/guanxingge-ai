// Run directly with Node. Record canvas geometry and keep real offscreen pixel buffers.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
class Path2D {rect(){} moveTo(){} arc(){}}
function makeCanvas(){
 const calls=[],el={style:{},calls,setAttribute(){},remove(){this.removed=true}}
 let depth=0
 const ctx={
  createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},
  putImageData(img){el.pixels=img.data},
  save(){depth++},restore(){assert.ok(--depth>=0,'unbalanced restore')}
 }
 const gradient={addColorStop(p){assert.ok(p>=0&&p<=1)}}
 for(const fn of ['createRadialGradient','createLinearGradient','setTransform','translate','scale',
  'rotate','clearRect','fillRect','beginPath','closePath','fill','stroke','moveTo','lineTo','arc',
  'ellipse','bezierCurveTo','quadraticCurveTo','clip','drawImage']){
  ctx[fn]=(...args)=>{
   for(const x of args)if(typeof x==='number')assert.ok(Number.isFinite(x),fn)
   if(fn==='ellipse')assert.ok(args[2]>=0&&args[3]>=0)
   if(fn==='arc')assert.ok(args[2]>=0)
   calls.push([fn,...args])
   if(fn.endsWith('Gradient'))return gradient
  }
 }
 el.getContext=()=>ctx
 el.balanced=()=>assert.equal(depth,0,'unrestored canvas state')
 return el
}
function exercise(file,name){
 const env={window:{devicePixelRatio:2},document:{createElement:makeCanvas},Path2D,Math}
 vm.runInNewContext(fs.readFileSync(__dirname+'/../dist/'+file+'.js','utf8'),env,{filename:file+'.js'})
 const host={clientWidth:0,clientHeight:0,appendChild(el){this.canvas=el}}
 const scene=env.window[name].mount(host),canvas=host.canvas
 const calls=fn=>canvas.calls.filter(c=>c[0]===fn).map(c=>c.slice(1))
 scene.draw()
 assert.equal(canvas.calls.length,0,'hidden host')
 const paper=file==='filament',layers=new Set()
 let fullWidth,initial,turned
 for(let i=0;i<160;i++){
  const small=i>=4
  host.clientWidth=paper?(small?663:1672):(small?200:760)
  host.clientHeight=paper?Math.round(host.clientWidth*941/1672):host.clientWidth/2
  const origin=i%3===1?null:Object.freeze({x:174+i*.6,y:i===0?417:216+i*3})
  canvas.calls.length=0
  const t=i*.33,yaw=i===1?0:3*Math.sin(i*.32),pitch=i===1?0:.8*Math.sin(i*.14)
  scene.draw(t,yaw,pitch,origin)
  canvas.balanced()
  assert.equal(calls('clearRect').length,1)
  assert.ok(calls('setTransform').length)
  if(!i)fullWidth=canvas.width
  if(small)assert.ok(canvas.width>0&&canvas.width<fullWidth,'resize')
  if(paper){
   const dots=calls('arc').filter(a=>a[2]===8.85).map(a=>a.slice(0,2))
   assert.deepEqual(dots,origin?[[origin.x,origin.y]]:[],'menu anchor')
   assert.deepEqual(calls('moveTo')[0],origin?[origin.x,origin.y]:[-418,321])
   assert.equal(calls('ellipse').length,2)
   assert.ok(calls('clip').length>=4,'supports, brass rings and globe masks')
   const [left,right]=calls('quadraticCurveTo')
   assert.equal(right[2],1672)
   assert.ok(calls('translate').some(([x,y])=>x===left[2]&&y===left[3]),'pearl follows thread')
   if(!i)assert.deepEqual(left.slice(2),[1185,581])
   const orbit=calls('ellipse')[0]
   if(i===0)initial=orbit
   if(i===1)assert.notDeepEqual(orbit,initial,'automatic orbit')
   if(i===2){
    scene.draw(t,0,0,origin)
    assert.notDeepEqual(orbit,calls('ellipse').at(-2),'tilted orbit')
   }
  }else{
   const images=calls('drawImage')
   assert.equal(images.length,2)
   assert.equal(calls('ellipse').length,4)
   const index=images.findIndex(c=>c[3]===380)
   assert.ok(index>=0)
   layers.add(index)
   const [body]=images[index],[,x,y,d]=images[1-index]
   assert.equal(body.pixels[3],0,'transparent outside sphere')
   const center=4*(body.width+1)*Math.floor(body.width/2)
   assert.equal(body.pixels[center+3],255)
   assert.ok(body.pixels[center]>body.pixels[center+1])
   if(!i){
    assert.ok(Math.abs(x+d/2+1069-1174)<2&&Math.abs(y+d/2+383-427)<2,'initial satellite')
    initial=body.pixels.slice()
   }
   if(i===1)assert.ok(initial.some((v,k)=>v!==body.pixels[k]),'automatic texture rotation')
   if(i===2){
    turned=body.pixels.slice()
    scene.draw(t,0,0)
    assert.ok(turned.some((v,k)=>v!==body.pixels[k]),'dragged texture')
    scene.draw(t,yaw,pitch)
    assert.deepEqual(body.pixels,turned,'same inputs restore the same pixels')
   }
  }
 }
 if(!paper)assert.equal(layers.size,2,'satellite passes in front and behind')
 scene.dispose()
 canvas.calls.length=0
 scene.draw(9,1,.4)
 assert.ok(canvas.removed)
 assert.equal(canvas.calls.length,0,'disposed renderer is inactive')
 env.document.createElement=()=>({getContext:()=>null})
 const unsupported=env.window[name].mount(host)
 unsupported.draw()
 unsupported.dispose()
}
exercise('scarlet','GXScarlet')
exercise('filament','GXFilament')
console.log('PASS edition motion: lacquer pixels, orbit depth, thread anchors, clipping, tilt, resize and cleanup')
