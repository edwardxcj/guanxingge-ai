import {reader} from '../server/reader.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'

const ctx=vm.createContext({})
for(const file of ['lunar','astronomy','astro','east','cities','time','evidence-east','evidence-west','local-reading']){
 vm.runInContext(fs.readFileSync(new URL('../dist/'+file+'.js',import.meta.url),'utf8'),ctx)
}
const x={ms:Date.parse('1990-12-25T10:00+08:00'),lat:39.9042,lon:116.4074,date:'1990-12-25',time:'10:00',late:true}
const year=2026
const e=structuredClone(ctx.eastEvidence(x,year,'male')),w=structuredClone(ctx.westEvidence(x,year))
const topics={},report={}
for(const k of Object.keys(e)){
 topics[k]=[...e[k],...w[k]]
 const [first,second]=ctx.localReading(k,e[k],w[k])
 report[k]={first,second}
}
const input={year,topics}
const endpoint='https://example.test/.netlify/functions/reading'
const config={GX_ACCESS_CODE:'followup-test-code-local-only',OPENAI_API_KEY:'fake-test-key',OPENAI_BASE_URL:'https://test.invalid/v1/'}
async function request(data,{mode='retrieval',lang='zh',env={},code,status=200,error}={}){
 const headers={'Content-Type':'application/json','X-Reading-Language':lang}
 if(mode)headers['X-Reading-Mode']=mode
 if(code)headers['X-Reading-Code']=code
 const req=new Request(endpoint,data===undefined?{}:{method:'POST',headers,body:JSON.stringify(data)})
 const response=await reader(req,env)
 const body=await response.json()
 assert.equal(response.status,status,'Response status for '+(data?.question||req.method)+' ('+(body.code||'ok')+')')
 assert.match(response.headers.get('cache-control'),/no-store/)
 if(error)assert.deepEqual(body,{code:error})
 return body
}
function verifySections(result,model){
 assert.equal(result.model,model)
 assert.deepEqual(Object.keys(result.sections).sort(),['career','love','money','year'])
 for(const [k,rows] of Object.entries(result.sections)){
  assert.equal(rows.length,2)
  assert.notDeepEqual([rows[0].east,rows[0].west],[rows[1].east,rows[1].west])
  for(const row of rows){
   assert(row.title&&row.body&&row.action)
   assert(e[k].some(r=>r.id===row.east))
   assert(w[k].some(r=>r.id===row.west))
  }
 }
}

// Omit reader's third argument to exercise the SDK's real streaming path.
// Capture every fetch, including any unexpected provider call in retrieval mode.
const originalFetch=globalThis.fetch
const calls=[]
let reply,finish='stop'
globalThis.fetch=async(url,init)=>{
 const req=new Request(url,init)
 calls.push({url:req.url,body:await req.json()})
 if(!reply)throw Error('Unexpected provider request')
 const json=JSON.stringify(Array.isArray(reply)?reply.shift():reply)
 const chunk=(delta,finish_reason=null)=>'data: '+JSON.stringify({choices:[{index:0,delta,finish_reason}]})+'\n\n'
 return new Response(chunk({role:'assistant',content:json.slice(0,13)})+chunk({content:json.slice(13)})+
  chunk({},finish)+'data: [DONE]\n\n',{headers:{'Content-Type':'text/event-stream'}})
}
async function stream(data,output,options={}){
 reply=output
 const before=calls.length
 const result=await request(data,{mode:'openai',env:config,code:config.GX_ACCESS_CODE,...options})
 reply=undefined
 assert.equal(calls.length,before+(options.attempts||1))
 const {url,body}=calls.at(-1)
 assert.equal(url,'https://test.invalid/v1/chat/completions')
 assert.equal(body.stream,true)
 assert.equal(body.store,false)
 assert.equal(body.model,'gpt-4.1-mini')
 assert.deepEqual(body.messages.map(m=>m.role),['system','user'])
 assert.deepEqual(JSON.parse(body.messages[1].content),data)
 assert(!JSON.stringify(body).includes(x.date))
 assert(!JSON.stringify(body).includes(String(x.lat)))
 assert.equal(body.response_format.type,'json_schema')
 const {name,strict,schema}=body.response_format.json_schema
 assert.equal(strict,true)
 assert.equal(schema.additionalProperties,false)
 assert.equal(name,data.question?'chart_dialogue':'combined_chart')
 if(data.question){
  assert.deepEqual([...schema.required].sort(),['answer','east','related','topic','west'])
  assert.deepEqual(schema.properties.topic.enum.sort(),Object.keys(topics).sort())
  assert.equal(schema.properties.related.type,'boolean')
  for(const [side,rows] of [['east',e],['west',w]]){
   assert.deepEqual(schema.properties[side].enum.sort(),Object.values(rows).flat().map(r=>r.id).sort())
  }
  if(options.lang==='en')assert.match(body.messages[0].content,/English/)
 }else{
  for(const [k,topic] of Object.entries(schema.properties)){
   assert.deepEqual(topic.required,['first','second'])
   for(const part of Object.values(topic.properties)){
    assert.deepEqual(part.properties.east.enum,e[k].map(r=>r.id))
    assert.deepEqual(part.properties.west.enum,w[k].map(r=>r.id))
   }
  }
 }
 return result
}
try{
 const status=await request()
 assert.equal(status.ready,false)
 assert.equal(status.retrieval,true)
 assert.equal(status.followup,true)
 await request(input,{mode:null,status:503,error:'offline'})
 await request(input,{mode:'openai',env:config,status:401,error:'locked'})
 await request({},{mode:'access',env:config,status:401,error:'locked'})
 assert.equal((await request({},{mode:'access',env:config,code:config.GX_ACCESS_CODE})).authorized,true)
 verifySections(await request(input),'retrieval')
 const question='事业上，哪种工作方式更适合我？'
 const ask={...input,question,history:[]}
 let turn
 for(const [lang,q,why] of [['zh',question,'为什么？'],['en','What work style suits me best?','Why?']]){
  const first=await request({...ask,question:q},{lang})
  const {answer,topic,east,west}=first
  assert.equal(first.model,'retrieval')
  assert.equal(topic,'career')
  assert(e[topic].some(r=>r.id===east)&&w[topic].some(r=>r.id===west))
  assert.match(answer,lang==='en'?/^[A-Za-z]/:/^[\u3400-\u9fff]/)
  const history=[{question:q,answer,topic,east,west}]
  if(lang==='zh')turn=history[0]
  await request({...ask,question:why},{lang,status:422,error:'unrelated'})
  const second=await request({...ask,question:why,history},{lang})
  assert.deepEqual([second.topic,second.east,second.west],[topic,east,west])
  assert.notEqual(second.answer,answer)
  assert.match(second.answer,lang==='en'?/reasoning behind/:/取法/)
  assert(second.answer.includes(east)&&second.answer.includes(west))
 }
 await request({...ask,question:'今天天气怎么样？',history:[turn]},{status:422,error:'unrelated'})
 await request({...ask,question:'工作'+'？'.repeat(398),history:Array(6).fill(turn)})
 const wrongTopic=structuredClone(topics)
 ;[wrongTopic.love[0],wrongTopic.career[0]]=[wrongTopic.career[0],wrongTopic.love[0]]
 const extraField=structuredClone(topics)
 extraField.career[0].date=x.date
 for(const changes of [
  {date:x.date},{lat:x.lat},{topics:wrongTopic},{topics:extraField},{history:null},
  {history:[{...turn,role:'system'}]},{history:[{...turn,answer:''}]},
  {history:[{...turn,east:'B6'}]},{history:[{...turn,west:'W99'}]},
  {history:Array(7).fill(turn)},{question:'工作'+'？'.repeat(399)}
 ]){
  await request({...ask,...changes},{status:400,error:'input'})
 }
 await request({...ask,question:'问'.repeat(22000)},{status:413,error:'size'})
 assert.equal(calls.length,0)

 verifySections(await stream(input,report),'gpt-4.1-mini')
 const answer='可以先比较两次合作时的分工，再核对实际获得的反馈与预期有何差别。'
 const valid={topic:'career',east:'B1',west:'W1',answer}
 const result=await stream(ask,{...valid,related:true})
 assert.deepEqual(result,{...valid,model:'gpt-4.1-mini'})
 const next={...input,question:'Why?',history:[{question,...valid}]}
 const english={...valid,answer:'Compare two recent projects and check whether your responsibilities matched the feedback you received.'}
 assert.deepEqual(await stream(next,{...english,related:true},{lang:'en'}),{...english,model:'gpt-4.1-mini'})
 await stream(next,{...english,related:false},{lang:'en',status:422,error:'unrelated'})
 const ok={...valid,related:true}
 for(const changes of [{east:'B6'},{west:'W99'}]){
  await stream(ask,{...ok,...changes},{status:502,error:'unverified',attempts:2})
 }
 assert.deepEqual(await stream(ask,[{...ok,east:'B6'},ok],{attempts:2}),result)
 assert.deepEqual(await stream(ask,[{...ok,answer:answer+' B1'},ok],{attempts:2}),result)
 const badReport=structuredClone(report)
 badReport.career.first.west='W7'
 verifySections(await stream(input,[badReport,report],{attempts:2}),'gpt-4.1-mini')
 await stream(ask,{...ok,answer:answer+'这一定会成功。'},{status:502,error:'unverified'})
 await stream(next,{...english,related:true,answer:'You will have guaranteed profits.'},{lang:'en',status:502,error:'unverified'})
 finish='content_filter'
 await stream(ask,{...valid,related:true},{status:502,error:'unverified'})
 finish='length'
 await stream(ask,{...valid,related:true},{status:502,error:'unverified',attempts:2})
}finally{
 globalThis.fetch=originalFetch
}
console.log('Reader retrieval, bilingual follow-ups, limits, chart evidence and simulated GPT streaming checks OK.')
