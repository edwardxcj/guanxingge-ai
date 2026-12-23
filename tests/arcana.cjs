const fs=require('node:fs')
const vm=require('node:vm')
const assert=require('node:assert/strict')
const source=fs.readFileSync(require('node:path').join(__dirname,'../dist/tarot.js'),'utf8')
const api=vm.createContext({})
vm.runInContext(source.replace('Object.assign(globalThis,{tarotHome','Object.assign(globalThis,{cards,graphic,tarotHome'),api)
const allIds=new Set(),drawings=new Set(),checkedPaths=new Set()
function checkIds(svg){
 const local=new Set()
 for(const [,id] of svg.matchAll(/ id="([^"]+)"/g)){
  assert(!allIds.has(id),'Duplicate SVG id '+id)
  local.add(id)
  allIds.add(id)
 }
 for(const [,ref] of svg.matchAll(/(?:url\(#|href="#)([\w-]+)/g))assert(local.has(ref),'Missing '+ref)
}
function checkPath(d){
 if(checkedPaths.has(d))return
 checkedPaths.add(d)
 // The plates use absolute and relative paths with plain decimal coordinates.
 const arity={m:2,l:2,h:1,v:1,c:6,q:4,s:4,t:2,a:7,z:0}
 assert.match(d,/^[Mm]/)
 for(const [,type,args] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)){
  const n=arity[type.toLowerCase()]
  const numbers=args.match(/-?(?:\d*\.)?\d+/g)||[]
  assert.equal(args.replace(/-?(?:\d*\.)?\d+/g,'').trim(),'',d)
  assert(n===0?!numbers.length:n&&numbers.length>=n&&numbers.length%n===0,d)
 }
}
assert.equal(api.cards.length,78)
for(let id=0;id<api.cards.length;id++){
 const card=api.cards[id],face=api.graphic(id),detail=api.graphic(id,false,true)
 assert.match(face,/tr-face/)
 assert.doesNotMatch(face,/@|undefined|NaN|Infinity|href="[^#]/)
 assert.equal(api.graphic(id,true).replace(' tr-invert',''),face)
 assert.equal(detail.replaceAll('gxCloseup','gxTarot'),face)
 checkIds(face)
 checkIds(detail)
 for(const [,d] of face.matchAll(/ d="([^"]+)"/g))checkPath(d)
 const pips=(face.match(/<use href=/g)||[]).length
 assert.equal(pips,card.suit<0?0:card.index<10?card.index+1:1,card.name)
 // Rank text and DOM names alone must not distinguish two illustrations.
 const art=face.replaceAll('gxTarot'+id+'-','').replace(/<text.*?<\/text>/g,'')
 assert(!drawings.has(art),card.name)
 drawings.add(art)
}
console.log('78 unique Tarot faces, pip counts, reversals, paths and independent detail views verified.')
