'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const base=require('node:path').join(__dirname,'../dist')
const getFile=f=>fs.readFileSync(require('node:path').join(base,f),'utf8')
const nodes=new Map(),storage=new Map()
function get(s){
 if(!nodes.has(s))nodes.set(s,{dataset:{},addEventListener(){},querySelector:get,querySelectorAll:()=>[],innerHTML:'',classList:{add(){},remove(){},toggle(){}},focus(){},setAttribute(){},showModal(){},close(){}})
 return nodes.get(s)
}
const ctx=vm.createContext({crypto,Intl,document:{documentElement:get('html'),body:get('body'),querySelector:get,querySelectorAll:()=>[],addEventListener(){}},addEventListener(){},scrollTo(){},location:{hash:'',protocol:'file:'},setInterval(){},setTimeout(){},clearTimeout(){},navigator:{},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},history:{pushState(){}}})
ctx.window=ctx
const run=s=>vm.runInContext(s,ctx)
for(const [,f] of getFile('index.html').matchAll(/<script src="(.*?)"/g))run(getFile(f))
const db='guanxing:local:v1'
const rec=(id,type,tag,city)=>({id,type,name:tag+' · '+type,desc:city,at:Date.now(),input:{city,tag,date:'1990-10-18'}})
const a=rec('a','ai','小明','浙江省 · 台州市 · 仙居县'),b=rec('b','astro','B <span>','北京')
storage.set(db,JSON.stringify([a,b]))
run('route("records")')
assert(get('#app').innerHTML.includes('&lt;span&gt;'))
assert.equal(run('GXCollection.filter(saved,"Xianju 小明","ai").length'),1)
assert.equal(run('GXCollection.filter(saved,"北京","ai").length'),0)
assert.equal(run('GXCollection.filter(saved,"1990","").length'),2)
run('GXCollection.update(1,false)')
assert.equal(run('GXCollection.filter(saved,"","")[0].r.id'),'b')
const changed=JSON.parse(storage.get(db))
changed.unshift(rec('c','qimen','new','温州'))
storage.set(db,JSON.stringify(changed))
run('GXCollection.update(0,true)')
assert.deepEqual(JSON.parse(storage.get(db)).map(r=>r.id),['c','b'])
assert.equal(JSON.parse(storage.get(db))[1].pinned,true)
const m=run('GXMonth')
for(const year of [2024,2026])for(let i=0;i<12;i++){
 const date=new Date(year,i,1,12)
 assert.equal((m.grid(date).match(/lunaDay:/g)||[]).length,new Date(year,i+1,0).getDate())
 const ev=m.phases(date)
 const n=(ev.match(/lunaDay:/g)||[]).length
 assert(n>=3&&n<=5)
 assert(!/undefined|NaN/.test(ev))
}
m.open();m.pick(9);assert(get('#lunaDetail').innerHTML.includes('当地正午'))
console.log('Reading shelf: pin, filter, cross-tab deletion, escaping and 24 months of phases passed.')
