const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const file=name=>fs.readFileSync(path.join(__dirname,'../dist',name+'.js'),'utf8')
let sample=0,randCount=0
const inp={value:'',focus(){}},form={},board={dataset:{},querySelectorAll:()=>[],querySelector:()=>({})}
const s={
 GXLocale:{text:s=>s},app:{innerHTML:''},current:null,page:'dice',matchMedia:()=>({matches:true}),loadRecords:()=>[],
 $:k=>k==='#dgQ'?inp:k==='#dgForm'?form:k==='#diceBoard'?board:{focus(){}},
 esc:v=>String(v).replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),
 icon:k=>k,notify:()=>{},topbar:()=>'',btn:k=>k,showModal:()=>{},
 crypto:{getRandomValues(a){randCount++;a[0]=sample++%256;return a},randomUUID:()=>'unique'}
}
vm.createContext(s)
vm.runInContext(file('astro'),s)
vm.runInContext(file('dice').replace('Object.assign(globalThis,{diceHome','Object.assign(globalThis,{read,draw,gem,planes,diceHome'),s)
let all=new Set()
for(let p=0;p<12;p++)for(let z=0;z<12;z++)for(let h=0;h<12;h++){
 const r=s.read([p,z,h])
 assert.ok(r.action&&r.summary&&!JSON.stringify(r).includes('undefined'))
 for(const item of r.items){assert.ok(r.summary.includes(item[0]));assert.ok(r.summary.includes(item[2]))}
 all.add(r.desc)
}
assert.equal(all.size,1728)
for(const bad of [null,[-1,0,0],[0,'8',1],[0,,0],[1,0,12],[0,3.5,0],[]])assert.throws(()=>s.read(bad))
for(let i=0;i<3;i++)for(let n=0;n<12;n++){
 for(const t of [0,.12,.56,.74,.91,1]){
 const svg=s.gem(i,n,t)
 assert.doesNotMatch(svg,/undefined|NaN|Infinity/)
 if(!t)assert.equal((svg.match(/<text /g)||[]).length,6)
 }
}
assert.equal(s.planes.length,12)
for(const [n,x,y] of s.planes)for(const a of [n,x,y])for(const b of [n,x,y]){
 const d=a.reduce((sum,v,i)=>sum+v*b[i],0)
 assert.ok(Math.abs(d-(a===b?1:0))<1e-8)
}
const counts=Array(12).fill(0)
for(let i=0;i<84;i++)for(const n of s.draw())counts[n]++
assert.deepEqual(counts,Array(12).fill(21))
assert.equal(randCount,252)
assert.equal(s.draw().join(','),'0,1,2')
assert.equal(randCount,259)
s.diceHome()
assert.ok(form.onsubmit)
assert.equal(s.diceAction('save'),false)
assert.equal(s.diceAction('diceExample0'),true)
assert.match(inp.value,/合作/)
inp.value='<img onerror=bad>'
s.diceAction('diceRoll')
assert.equal(s.current.type,'dice')
assert.equal(s.current.input.question,inp.value)
assert.match(s.app.innerHTML,/id="save"/)
assert.doesNotMatch(s.app.innerHTML,/<img/)
const record=JSON.parse(JSON.stringify(s.current))
const before=randCount
s.openDice(record)
assert.equal(randCount,before)
assert.ok(s.app.innerHTML.includes(record.desc))
s.openDice({input:{faces:[99,0,0]}})
assert.equal(s.current,null)
console.log('Dice OK: 1728 readings, 12 pentagonal planes, unbiased sampling, storage roundtrip, escaping and bad data.')
