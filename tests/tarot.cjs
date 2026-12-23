const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=fs.readFileSync(require('node:path').join(__dirname,'../dist/tarot.js'),'utf8')
let n=3,rev=true,warning='',modal=''
const c=vm.createContext({
 app:{innerHTML:''},current:null,crypto:require('node:crypto').webcrypto,window:{scrollTo(){}},
 esc:t=>String(t).replaceAll('<','&lt;'),ext:u=>u,showModal:(a,b)=>modal=b,
 topbar:(a,b)=>a+b,btn:(a,b)=>a+b,resultTop:n=>n,notify:t=>warning=t,
 $:s=>({focus(){},value:s==='#trAsk'?'<script>问题</script>':String(n),checked:rev})
})
vm.runInContext(src.replace('Object.assign(globalThis,{tarotHome','Object.assign(globalThis,{cards,shuffle,graphic,peek:()=>state,tarotHome'),c)
const act=a=>assert.equal(c.tarotAction('tarot-'+a),true)
assert.equal(c.cards.length,78);assert.equal(new Set(c.cards.map(v=>v.name)).size,78)
assert.equal(c.cards[8].name,'力量');assert.equal(c.cards[11].name,'正义')
assert.equal(c.cards[77].name,'星币国王')
for(let i=0;i<78;i++){
  assert.equal(c.cards[i].meaning.length,4)
  assert.ok(c.cards[i].meaning.every(t=>t.length>2))
  assert.doesNotMatch(c.graphic(i),/undefined|NaN/)
  assert.match(c.graphic(i,true),/tr-invert/)
}
for(let i=0;i<90;i++){
 const deck=c.shuffle(78,true);assert.equal(new Set(deck.map(v=>v.id)).size,78)
 assert.ok(deck.every(v=>typeof v.rev==='boolean'))
}
c.tarotHome()
assert.equal(c.tarotAction('save'),false);act('help');assert.match(modal,/78 张牌/)
act('shuffle')
assert.ok(!warning,warning);assert.doesNotMatch(c.app.innerHTML,/<script>/)
const d=c.peek().deck
act('pick0');act('pick0');assert.equal(c.peek().selected.length,0)
act('pick1');act('next');act('pick11');act('prev');act('prev');act('pick77')
assert.equal(c.peek().selected.length,3)
act('flip')
assert.equal(c.current.type,'tarot')
assert.equal(c.current.input.draw.map(v=>v.id).join(),[d[1],d[11],d[77]].map(v=>v.id).join())
const old=JSON.parse(JSON.stringify(c.current)), html=c.app.innerHTML
c.tarotHome(); c.openTarot(old); assert.equal(c.app.innerHTML,html)
n=1;rev=false;c.tarotHome();act('shuffle');act('pick2');act('again')
assert.equal(c.peek().selected.length,0)
act('pick5');act('pick3');act('flip');assert.equal(c.current.input.draw.length,1)
assert.equal(c.current.input.draw[0].rev,false)
c.openTarot({input:{draw:[{id:80,rev:false}]}});assert.ok(warning)
console.log('塔罗测试通过。78 张、正逆位、跨组选牌与撤选、重新洗牌、翻牌及重开记录。')
