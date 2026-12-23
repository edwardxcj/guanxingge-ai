import assert from 'node:assert/strict'
import vm from 'node:vm'
import fs from 'node:fs'
const keys=['career','money','love','year'],secret='sample-test-only-owner-code'
const topics=Object.fromEntries(keys.map((key,i)=>[key,[{id:'B'+i},{id:'W'+i}]]))
const mat={topics},rec={type:'ai',name:'Sample',id:'saved',input:{year:2026,city:'Private town',date:'1990-12-25'}}
const requests=[],modes=[],rows=[{...rec}]
const modal=new EventTarget()
modal.close=()=>{modal.open=false;modal.dispatchEvent(new Event('close'))}
const elements={'.gx-cloud-actions':{},'#gxPending':{},'#gxCloudStatus':{}}
const ctx=vm.createContext({
 AbortController,setTimeout,clearTimeout,crypto,current:rec,modal,jointEndpoint:'/reading',jointKeys:keys,
 GXLocale:{add(){},english:false},GXConversation:{setMode:mode=>modes.push(mode)},
 document:{createElement(){}},staticSite:false,$:s=>elements[s],btn:a=>a+' ',
 showModal(){
  modal.open=true
  elements['#gxConsent']={elements:{code:{value:''}}}
 },
 loadRecords:()=>rows.slice(),commit:items=>{Object.assign(rows,items);return true},
 jointReport(next,material,code){ctx.current=next;ctx.authorized=code===secret;assert.equal(material,mat)},
 async fetch(url,opts){
  assert.equal(url,'/reading')
  if(!opts.method)return Response.json({retrieval:true,ready:true,followup:true})
  const h=opts.headers,mode=h['X-Reading-Mode'],code=h['X-Reading-Code'],data=JSON.parse(opts.body)
  requests.push({mode,code,data})
  assert(!opts.body.includes('Private town')&&!opts.body.includes('1990-12-25')&&!opts.body.includes(secret))
  if(mode!=='retrieval'&&code!==secret)return Response.json({code:'locked'},{status:401})
  const model=mode==='retrieval'?'retrieval':'gpt-4.1-mini'
  if(mode==='access')return Response.json({authorized:true,model})
  if(data.question)return Response.json({model,topic:'career',east:'B0',west:'W0',answer:'Sample'})
  return Response.json({model,sections:Object.fromEntries(keys.map((key,i)=>[key,Array(2).fill({east:'B'+i,west:'W'+i})]))})
 }
})
vm.runInContext(fs.readFileSync(new URL('../dist/cloud.js',import.meta.url),'utf8'),ctx)
const cloud=vm.runInContext('GXCloud',ctx)
const submit=async value=>{
 const form=elements['#gxConsent']
 form.elements.code.value=value
 await form.onsubmit({preventDefault(){}})
 assert.equal(form.elements.code.value,'')
}
const turn={topic:'career',east:'B0',west:'W0',question:'why',answer:'Sample',model:'retrieval',private:'never'}
const question={rec,mat,question:'why?',history:Array(9).fill(turn),signal:new AbortController().signal}
await cloud.mount(rec,mat)
assert.equal(modes.at(-1),'retrieval')
await cloud.ask(question)
assert.equal(requests.at(-1).code,undefined)
assert.equal(requests.at(-1).data.history.length,6)
assert(!JSON.stringify(requests.at(-1).data).includes('never'))
cloud.prompt('enable')
await submit('bad')
assert.equal(modes.at(-1),'retrieval')
assert(modal.open)
await submit(secret)
assert.deepEqual(requests.at(-1).data,{})
assert.equal(modes.at(-1),'openai')
assert(!modal.open)
assert.equal((await cloud.ask(question)).model,'gpt-4.1-mini')
assert.equal(requests.at(-1).code,secret)
rec.chat=[turn]
assert(ctx.gxPersistChat(rec))
assert.equal(rows[0].chat.length,1)
assert(!JSON.stringify(rows).includes(secret))
cloud.prompt('lookup')
await cloud.ask(question)
assert.equal(requests.at(-1).mode,'retrieval')
assert.equal(requests.at(-1).code,undefined)
cloud.prompt('openai')
await submit(secret)
assert(ctx.authorized)
assert.equal(ctx.current.cloud.model,'gpt-4.1-mini')
assert(!JSON.stringify(ctx.current).includes(secret))
assert.notEqual(ctx.current.id,rec.id)
cloud.reset()
await cloud.mount(ctx.current,mat)
assert.equal(modes.at(-1),'retrieval')
assert.throws(()=>cloud.ask(question))
assert(!JSON.stringify(await cloud.ask({...question,rec:ctx.current})).includes(secret))
assert.equal(requests.at(-1).code,undefined)
console.log('Mock cloud UI: consent, code checks, session reset, six-turn history, report isolation and privacy OK.')
