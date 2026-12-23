const assert = require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs')
globalThis.Astronomy=require('../dist/astronomy.js')
Object.assign(globalThis,require('../dist/lunar.js'))
for (const file of ['astro','east','yi','yao','study','wheel','art','charts'])vm.runInThisContext(fs.readFileSync(__dirname+'/../dist/'+file+'.js','utf8'))
assert.equal(Yi.hexagrams.length,64)
for(const h of Yi.hexagrams){
  assert.equal(Yao[h.num].length,6)
  for(const [idx,bit] of h.lines.entries()) assert.ok(Yao[h.num][idx].slice(0,2).includes(bit?'九':'六'))
}
assert.equal(Study.length,12)
assert.ok(cycles(Date.parse('2022-03-09T20:51:00+08:00')).includes('2030-12-12'))
assert.ok(cycles(Date.parse('2018-06-11T09:30:00+08:00')).includes('2020-03-21'))
for(let i=0;i<40;i++){
 const ms=Date.UTC(1900+5*i,i%12,15)
 assert.doesNotMatch(cycles(ms),/NaN|undefined/)
 let ch=Astro.chart(ms,-35+1.4*i,110)
 assert.doesNotMatch(western(ch),/NaN|undefined/)
}
console.log('Validated cycles, all 384 line labels and chart output.')
