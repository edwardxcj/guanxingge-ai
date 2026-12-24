'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=file=>fs.readFileSync(path.join(__dirname,'../dist',file),'utf8')
let html
const apex='https://changjianxiong.com',www='https://www.changjianxiong.com'



// Exercise the actual preview scripts in document order. Only the renderers
// are instrumented here; their animation clocks have separate tests.
function exercise(edition,expected,query='',origin=apex){
 const nodes={},listeners={},calls=[],messages=[],frames=[],access=[]
 const select=s=>nodes[s]??={dataset:{},setAttribute(){},querySelector:select}
 const root=select('html')
 root.dataset.preview=html.match(/data-preview="(.*?)"/)[1]
 const parent={postMessage:(data,target)=>messages.push([data.type,data.id,target])}
 const ctx=vm.createContext({
  parent,URL,location:{href:'https://example.org/portfolio/?edition='+edition+query+'#records'},
  document:{documentElement:root,querySelector:select,addEventListener(){}},
  addEventListener:(type,fn)=>listeners[type]=fn,
  requestAnimationFrame:fn=>frames.push(fn)
 })
 ctx.window=ctx
 for(const field of ['localStorage','sessionStorage','AudioContext']){
  Object.defineProperty(ctx,field,{get(){access.push(field)}})
 }
 for(const key of ['GXOrrery','GXPrints']){
  const camera={mount(el,paused){calls.push([key,paused])},pause(value){calls.push(value)}}
  Object.defineProperty(ctx,key,{get:()=>camera,set(){}})
 }
 for(const [,src] of html.matchAll(/<script src="(.*?)"/g))vm.runInContext(read(src),ctx,{filename:src})
 assert.equal(root.dataset.page,'home')
 assert.equal(root.dataset.edition,expected)
 assert.equal(root.lang,'en')
 assert.match(select('#app').innerHTML,/class="themeHero"/)
 assert.equal(vm.runInContext("GXLocale.text('观星阁')",ctx),'Star Pavilion')
 assert.deepEqual(calls,[[expected==='onyx'?'GXOrrery':'GXPrints',true]])
 assert.equal(ctx.onpopstate,undefined)
 assert.deepEqual(messages,[])
 frames.shift()()
 assert.deepEqual(messages,[])
 select('.orreryStage canvas').width=640
 frames.shift()()
 assert.deepEqual(messages,[['preview-ready','star-pavilion',origin]])

 const playback={type:'preview-playback',playing:true}
 listeners.message({origin:'https://changjianxiong.com.example.org',source:parent,data:playback})
 listeners.message({origin:origin===www?apex:www,source:parent,data:playback})
 listeners.message({origin,source:{},data:playback})
 listeners.message({origin,source:parent,data:{...playback,playing:'true'}})
 listeners.message({origin,source:parent,data:{...playback,type:'navigate'}})
 assert.equal(calls.length,1)
 for(const playing of [true,true,false,true])listeners.message({origin,source:parent,data:{...playback,playing}})
 assert.deepEqual(calls.slice(1),[false,true,false])
 assert.deepEqual(access,[])
}
async function verify(){
 const {default:serve,config}=await import('../netlify/functions/portfolio.mjs')
 const request=method=>serve(new Request('https://example.org/portfolio/?edition=lacquer',{method}))
 assert.ok(config.path.includes('/portfolio/'))
 const response=await request('GET')
 assert.equal(response.status,200)
 assert.equal(response.headers.get('Content-Security-Policy').match(/frame-ancestors ([^;]+)/)[1],apex+' '+www)
 assert.equal(response.headers.get('X-Frame-Options'),null)
 assert.equal((await request('POST')).status,405)
 assert.equal(await (await request('HEAD')).text(),'')
 html=await response.text()
 assert.match(html,/<body inert>/)
 assert.doesNotMatch(html,/\b(?:ambience|joint|collection|cloud)\.js/)
 assert.match(read('_redirects'),/^\/portfolio\/calibre\.jpg\s+\/calibre\.jpg\s+200\s*$/)
 exercise('lacquer','lacquer')
 exercise('onyx','onyx')
 exercise('lacquer','lacquer','&www=1',www)
 exercise('onyx','onyx','&www=1',www)
 exercise('paper','onyx','&www=https://example.org')
 console.log('Portfolio home only, English editions, no storage and trusted playback passed.')
}
verify().catch(error=>{console.error(error);process.exitCode=1})
