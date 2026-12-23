import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {retrieve} from '../server/retrieval.mjs'

// Exercise the UI's actual bilingual templates against the server lookup,
// with the clipboard and all network calls replaced by in-memory doubles.
const fields=new Map()
function field(key){
 if(!fields.has(key))fields.set(key,{
  value:'',dataset:{},style:{},children:[],classList:{toggle(){}},isConnected:true,
  setAttribute(){},addEventListener(){},focus(){this.focused=true},
  scrollIntoView(){this.seen=true},querySelector:field,
  insertAdjacentHTML(where,html){this.lastElementChild={offsetTop:0};this.last=html}
 })
 return fields.get(key)
}
const document={documentElement:null,body:{dataset:{}},createElement(){},querySelector:field}
let sends=0,persisted=0,copied
const ctx=vm.createContext({
 document,location:{protocol:'https:'},AbortController,esc:String,icon:()=>'',init(){},
 setTimeout(){},clearTimeout(){},navigator:{clipboard:{writeText(text){copied=text}}},
 gxAsk({question,history,mat}){sends++;return retrieve({topics:mat.topics,year:2026,question,history},lang.english)},
 gxPersistChat(){persisted++;return true}
})
const run=s=>vm.runInContext(s,ctx)
for(const f of ['lunar','astronomy','astro','east','cities','time','evidence-east','evidence-west','local-reading','yi','yao','study','locale','en-chart','en-east','en-joint','en-common','conversation','joint']){
 run(readFileSync(new URL('../dist/'+f+'.js',import.meta.url),'utf8'))
}
const lang=run('GXLocale'),chat=run('GXConversation')
const x={year:2026,gender:'male',ms:Date.parse('1990-12-25T10:00+08:00'),lat:39.9042,lon:116.4074,date:'1990-12-25',time:'10:00',late:true}
const mat=ctx.jointMaterial(x),input=field('#gxQuestion'),rec={input:x}
const panel=chat.panel(rec)
assert.match(panel,/gx-source/)
chat.mount(rec,mat)
chat.setMode('retrieval')
for(const english of [false,true]){
 if(lang.english!==english)lang.toggle()
 for(const [topic,lines] of Object.entries(mat.local))for(const line of lines){
  const {east,west}=line
  const html=ctx.jointLine(line,mat.topics[topic],false,topic)
  assert(html.includes('data-act="jointAsk:'+topic+'" data-east="'+east+'" data-west="'+west+'"'))
  const button={isConnected:true,dataset:{east,west},closest:k=>k==='#topic-'+topic||field(k),focus(){}}
  const before=sends
  ctx.jointAction('jointAsk',topic,button)
  assert.equal(sends,before)
  assert.equal(field('.gx-source').hidden,false)
  assert(input.value.includes(east)&&input.value.includes(west))
  if(english)assert.doesNotMatch(input.value,/\p{Script=Han}/u)
  await field('form').onsubmit({preventDefault(){}})
  assert.equal(sends,before+1)
  const reply=rec.chat.at(-1)
  assert.deepEqual([reply.topic,reply.east,reply.west],[topic,east,west])
  assert.match(field('.gx-thread').last,/gx-copy/)
  assert.equal(input.value,'')
 }
}
assert.equal(sends,16)
assert.equal(persisted,16)
field('button').onclick()
assert.equal(field('.opinion').seen,true)
const stale={isConnected:true,dataset:{east:'B1',west:'W9999'},closest:()=>true}
chat.askLine(stale,'career')
assert.equal(input.value,'')
input.value='Keep my unfinished draft'
input.oninput()
const valid={...stale,dataset:mat.local.career[0]}
chat.askLine(valid,'career')
assert.equal(input.value,'Keep my unfinished draft')
const turn={
 querySelector:()=>({textContent:'A verified response.'}),
 querySelectorAll:()=>[{textContent:'B1 BaZi'},{textContent:'W1 Chart'}]
}
await field('.gx-thread').onclick({target:{closest:()=>({closest:()=>turn,isConnected:true})}})
assert.equal(copied,'A verified response.\n\nB1 BaZi · W1 Chart')
chat.stop()
input.value=''
chat.askLine(valid,'career')
assert.equal(input.value,'')
console.log('8 linked readings × 2 languages, explicit send, matching references, draft protection, clipboard and teardown OK.')
