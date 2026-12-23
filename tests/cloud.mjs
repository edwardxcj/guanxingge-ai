import {reader,validInput,normalize} from '../server/reader.mjs'
import {strict as assert} from 'node:assert'
import fs from 'node:fs'
import vm from 'node:vm'
const ctx=vm.createContext({})
for(const file of ['lunar','astronomy','astro','east','cities','time','evidence-east','evidence-west','local-reading'])vm.runInContext(fs.readFileSync(new URL('../dist/'+file+'.js',import.meta.url),'utf8'),ctx)
const x={ms:Date.parse('1990-12-25T10:00+08:00'),lat:39.9042,lon:116.4074,date:'1990-12-25',time:'10:00',late:true}
const year=2026
let e=ctx.eastEvidence(x,year,'male'),w=ctx.westEvidence(x,year)
const input={year,topics:{}},output={}
for(const k of Object.keys(e)){
 input.topics[k]=[...e[k],...w[k]]
 let [first,second]=ctx.localReading(k,e[k],w[k])
 output[k]={first,second}
}
assert(validInput(input))
assert(!validInput({...input,lat:34}))
assert.throws(()=>normalize({...output,career:{...output.career,first:{...output.career.first,east:'B6'}}},input.topics))
const config={GX_ACCESS_CODE:'test-record-opaque-secret-123',OPENAI_API_KEY:'sample',OPENAI_BASE_URL:'https://test.invalid/v1/'}
const submit=(arg,key=config.GX_ACCESS_CODE)=>new Request('https://example.test/.netlify/functions/reading',{method:'POST',headers:{'X-Reading-Code':key,'Content-Type':'application/json'},body:JSON.stringify(arg)})
const fake=async(url,init)=>{
 assert.equal(url,'https://test.invalid/v1/chat/completions')
 assert(!init.body.includes(x.date))
 assert(!init.body.includes(String(x.lat)))
 assert(JSON.parse(init.body).response_format.json_schema.strict)
 return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(output)}}]})
}
assert.equal((await reader(submit(input),{})).status,503)
for(const code of [undefined, '', 'too-short']){
 const env={...config,GX_ACCESS_CODE:code}
 const status=await reader(new Request('https://example.test/.netlify/functions/reading'),env)
 assert.equal((await status.json()).ready,false)
 assert.equal((await reader(submit(input),env)).status,503)
}
assert.equal((await reader(submit(input,'bad'),config)).status,401)
assert.equal((await reader(submit({...input,city:'北京'}),config)).status,400)
const result=await reader(submit(input),config,fake)
assert.equal(result.status,200)
assert.equal((await result.json()).sections.year.length,2)
const enRequest=submit(input)
enRequest.headers.set('X-Reading-Language','en')
const english=structuredClone(output)
for(const topic of Object.values(english)) for(const [k,r] of Object.entries(topic)){
 r.title='Context and response'
 r.body='Review how the two systems describe the situation and compare that interpretation against a recent example. '+k
 r.action='Ask a colleague for an example that does not fit this interpretation.'
}
const enResult=await reader(enRequest,config,async(url,init)=>{
 assert.match(JSON.parse(init.body).messages[0].content,/英语/)
 return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(english)}}]})
})
assert.equal(enResult.status,200)
assert.throws(()=>normalize(output,input.topics,true))
english.money.first.action='You will have guaranteed profits.'
assert.throws(()=>normalize(english,input.topics,true))
output.career.first.east='B99'
assert.equal((await reader(submit(input),config,fake)).status,502)
console.log('Mock gateway, access, privacy and invalid citation checks OK.')
