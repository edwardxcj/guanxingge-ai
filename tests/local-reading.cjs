'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const ctx=vm.createContext({});
for(const name of ['lunar','east','cities','astronomy','time','astro','evidence-east','evidence-west','local-reading']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/'+name+'.js'),'utf8'),ctx);
}
const {eastEvidence,westEvidence,localReading}=ctx;
const shapes=new Set(), totals={career:new Set(),money:new Set(),love:new Set(),year:new Set()};
let min=Infinity,max=0,fallback=0,total=0;
function check(x,y,g){
  const east=eastEvidence(x,y,g), west=westEvidence(x,y);
  const before=JSON.stringify({east,west}), seen=new Set();
  for(const topic of Object.keys(totals)){
    const be=east[topic], we=west[topic], rows=localReading(topic,be,we);
    assert.equal(rows.length,2);
    assert.deepEqual(rows,localReading(topic,be.slice().reverse(),we.slice().reverse()));
    for(const row of rows){
      assert.deepEqual(Object.keys(row),['title','body','action','east','west']);
      assert.ok(be.some(b=>b.id===row.east));
      assert.ok(we.some(w=>w.id===row.west));
      assert.doesNotMatch(JSON.stringify(row),/undefined|NaN|null|你的名字|测试城市|\d{4}-\d\d-\d\d|绝对|注定|必然|预测|准确率|大模型|科学证明|[<>]/);
      for(const value of Object.values(row)){
        assert.ok(!seen.has(value),value);
        seen.add(value);
      }
      assert.ok(row.body.length>=80 && row.body.length<=160,row.body.length+' '+row.body);
      assert.ok(row.action.length>=20);
      min=Math.min(min,row.body.length);
      max=Math.max(max,row.body.length);
      if(topic==='year'){
        const ref=we.find(w=>w.id===row.west);
        if(ref.fact.includes('样本中未见'))fallback++;
        assert.ok(row.body.includes(ref.fact.split('行运')[0]));
        assert.ok(row.body.includes(row.west==='W10'?'木星':'土星'));
        assert.doesNotMatch(row.east,/B8$/);
      }
      if(row.east==='B11') assert.notEqual(g,'none');
      shapes.add(row.east+'+'+row.west);
      totals[topic].add(row.body);
      total++;
    }
  }
  assert.equal(before,JSON.stringify({east,west}));
}
assert.throws(()=>localReading('love',[],[]));
assert.throws(()=>localReading('career',null,[]));
assert.throws(()=>localReading('invalid',[],[]));
for(let i=0;i<180;i++){
  const y=1901+i, birth=y-(i%5===0?0:i%43);
  const ms=Date.UTC(birth,i%5===0?11:i%12,i%5===0?31:i%27+1,i%24,i%60);
  const iso=new Date(ms).toISOString();
  check({ms,date:iso.slice(0,10),time:iso.slice(11,16),lat:-65+(i*13)%130,lon:(i*25)%359-179,
    late:i%2===0,solar:i%3===0,tag:'你的名字',city:'测试城市'},y,['none','male','female'][i%3]);
}
assert.ok(fallback>0);
for(const group of Object.values(totals))assert.ok(group.size>75);
console.log({charts:180,total,min,max,fallback,combinations:shapes.size,
  distinct:Object.fromEntries(Object.entries(totals).map(([key,items])=>[key,items.size]))});
