'use strict'
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const source=readFileSync(require('node:path').join(__dirname,'../dist/editions.js'),'utf8')
const key='guanxing:edition:v2', store=new Map()
function load(query='',blocked=false){
 const dom={dataset:{}},node={setAttribute(){}}
 const location={href:'https://example.org/?lang=zh'+query+'#astro'}
 const ctx=vm.createContext({URL,location,$:()=>node,document:{documentElement:dom},GXLocale:{addExact(){}},
  localStorage:{getItem:k=>{if(blocked)throw Error();return store.get(k)},setItem:(k,v)=>{if(blocked)throw Error();store.set(k,v)}},
  history:{replaceState:(a,b,url)=>{location.href=url}}
 })
 ctx.window=ctx
 vm.runInContext(source,ctx)
 assert.equal(vm.runInContext('GXEditions.id',ctx),dom.dataset.edition)
 return [dom.dataset.edition,location.href]
}
const clean='https://example.org/?lang=zh#astro'
assert.deepEqual(load(),['onyx',clean])
for(const edition of ['paper','lacquer','onyx']){
 assert.deepEqual(load('&edition='+edition),[edition,clean])
 assert.equal(store.get(key),edition)
 assert.deepEqual(load(),[edition,clean])
 assert.equal(load('&edition=__proto__')[0],edition)
}
store.set(key,'bad')
assert.equal(load()[0],'onyx')
assert.deepEqual(load('&edition=paper',true),['paper',clean])
assert.deepEqual(load('',true),['onyx',clean])
console.log('Edition links, stored preferences, unavailable storage and invalid inputs passed.')
