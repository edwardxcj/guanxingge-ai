'use strict'
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(path.join(__dirname,'../dist',f),'utf8')
const ctx=vm.createContext({
 document:{querySelector:()=>({addEventListener(){}}),addEventListener(){}},
 addEventListener(){},scrollTo(){},setInterval(){},location:{protocol:'file:',hash:''},crypto,Intl
})
ctx.window=ctx
const run=source=>vm.runInContext(source,ctx)
for(const [,file] of read('index.html').matchAll(/<script src="([^"]+)"/g))run(read(file))
run("page='ai';jointAction('jointSample')")
const groups=run('makeDeviceGroups(jointMaterial(current.input))')
const englishGroups=ctx.deviceEnglish(groups)
const cases=run('GXEnglishCases')
const data={language:'en',groups,englishGroups,cases}
const tr=run('GXLocale.translate')
assert.doesNotMatch(JSON.stringify(englishGroups),/[\u3400-\u9fff]/)
assert.doesNotMatch(JSON.stringify(data),/1990-12-25|10:00|Asia\/Shanghai|北京|示例/)
const lines=englishGroups[0].plans[0]
const summary='If you skipped a step under pressure, compare the priorities on that job with the skills a reader noticed. You could ask for an independent assessment of the finished piece.'
const question='Which repeated revisions could a peer review have caught on the original checklist?'
const results=[],calls=[]
let unloaded=false
// Simulate a constrained ranking, one grounded paragraph and one question.
// All other free responses fail validation and should fall back to excerpts.
const engine={
 chat:{completions:{async create(options){
  calls.push(options)
  let content='1'
  if(!options.response_format){
   const [system,user]=options.messages
   assert.match(system.content,/English/)
   assert.doesNotMatch(user.content,/[\u3400-\u9fff]/)
   content=user.content.includes(cases.B1W3)?question:
    user.content.includes(lines[1].title)?summary:'You will definitely succeed.'
  }
  return {choices:[{finish_reason:'stop',message:{content}}]}
 }}},
 async unload(){unloaded=true}
}
const worker=vm.createContext({
 self:{},postMessage:msg=>results.push(msg),
 navigator:{gpu:{requestAdapter:async()=>({features:new Set()})}},
 CreateMLCEngine:async()=>engine
})
vm.runInContext(read('inference-worker.js').replace(/^import .*$/m,''),worker)
assert.equal(Object.keys(cases).length,29)
for(const key of Object.keys(cases)){
 const {scene,options}=worker.scenario(key,question)
 assert.equal(tr(scene+options),cases[key])
}
assert.ok(worker.acceptsEnglishSummary(summary,lines))
assert.ok(worker.acceptsEnglishQuestion(question,lines[0],cases.B1W3))
assert.ok(!worker.acceptsEnglishSummary(summary,englishGroups[2].plans[0]))
assert.ok(!worker.acceptsEnglishQuestion(question,lines[1],cases.B6W7))
for(const word of ['guaranteed','will','must','buy','invest','sell','zodiac','Jupiter','Taurus','astrology','B1','2027','100%','<script>','股票','https://test','divorce','illness']){
 assert.ok(!worker.acceptsEnglishSummary(summary.replace('step',word),lines),word)
 assert.ok(!worker.acceptsEnglishQuestion(question.replace('peer',word),lines[0],cases.B1W3),word)
}
async function test(){
 await worker.self.onmessage({data})
 assert.ok(unloaded)
 const result=results.at(-1)
 assert.equal(result.state,'done')
 assert.equal(result.views.length,4)
 assert.equal(result.extra.length,8)
 assert.equal(result.views[0].summary,summary)
 assert.equal(result.extra[0].ask,question)
 assert.ok(result.extra.slice(1).every(s=>!s))
 assert.ok(result.views.slice(1).every(v=>v.picked===0&&v.summary===''))
 const report=ctx.assembleDeviceReport(groups,result)
 assert.equal(report.ranked,4)
 assert.equal(report.count,1)
 assert.equal(report.n,1)
 assert.equal(report.views.career.summary,summary)
 assert.equal(report.views.money.excerpts.length,2)
 assert.doesNotMatch(JSON.stringify(calls),/1990-12-25|10:00|Asia\/Shanghai|北京|示例/)
 // A stale or misaligned language payload must never attach a question
 // to an unrelated B/W pair.
 const swapped=englishGroups.slice()
 swapped[0]=englishGroups[1]
 await worker.self.onmessage({data:{...data,englishGroups:swapped}})
 assert.equal(results.at(-1).views[0].summary,'')
 assert.equal(results.at(-1).views[0].picked,0)
 assert.ok(!results.at(-1).extra[0])
 console.log('English device prompts, privacy, 29 examples, topic checks and excerpt fallback passed with a simulated engine.')
}
test().catch(err=>{console.error(err);process.exitCode=1})
