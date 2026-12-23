'use strict';
const assert=require('node:assert/strict');
globalThis.Astronomy=require('../dist/astronomy.js');
globalThis.Solar=require('../dist/lunar.js').Solar;
require('../dist/astro.js');
require('../dist/evidence-west.js');
const x={lat:-35,lon:150,ms:Date.parse('1995-04-05T02:00Z'),date:'1995-04-05',time:'12:00:00',zone:'Australia/Sydney',tag:'保密甲乙',city:'隐藏城名',gender:'性别标识'};
const r=westEvidence(x,2027);
assert.match(r.career[0].fact,/天顶白羊座 14°01′，落本命第11宫/);
assert.match(r.career[1].fact,/双鱼座，宫主木星射手座/);
assert.match(r.money[0].fact,/巨蟹座，宫主月亮双子座/);
assert.match(r.money[1].fact,/摩羯座，宫主土星双鱼座/);
assert.match(r.love[0].fact,/射手座，宫主木星射手座/);
assert.match(r.love[1].fact,/金星双鱼座/);
assert.match(r.year[0].fact,/2027年9月15日行运木星处女座 10°54′与本命月亮双子座 10°26′形成刑相/);
assert.match(r.year[1].fact,/2027年3月15日行运土星白羊座 14°43′与本命太阳白羊座 14°49′形成合相/);
assert.deepEqual(r,westEvidence({...x,tag:'其他',zone:'UTC',solar:true,late:false},2027));
assert.notDeepEqual(r.year,westEvidence(x,2026).year);
for(const y of [1900,1994,2100,2026.5])assert.throws(()=>westEvidence(x,y),RangeError);
let max=0, fallback=0, matches=0, next=0;
function test(form,year){
  const chart=Astro.chart(form.ms,form.lat,form.lon);
  const out=westEvidence(form,year);
  assert.deepEqual(Object.keys(out),['career','money','love','year']);
  const seen=new Set();
  for(const rows of Object.values(out)){
    assert.ok(rows.length>=2 && rows.length<=4);
    for(const row of rows){
      assert.deepEqual(Object.keys(row),['id','fact','rule','reading','check']);
      assert.ok(/^W\d+$/.test(row.id)&&!seen.has(row.id));
      seen.add(row.id);
      for(const value of Object.values(row)){
        assert.ok(value.length<=90&&value.length>0,value);
        assert.doesNotMatch(value,/undefined|NaN|保密甲乙|隐藏城名|性别标识|Sydney|12:00:00/);
        assert.ok(!value.includes(form.date));
        max=Math.max(max,value.length);
      }
    }
  }
  const targets=chart.planets.slice(0,7).map(p=>p.lon).concat([chart.asc,chart.mc]);
  for(const [i,e] of out.year.entries()){
    const m=/^(\d+)年(\d+)月15日/.exec(e.fact);
    const time=Date.UTC(+m[1],m[2]-1,15,4);
    const planet=['Jupiter','Saturn'][i];
    assert.ok(time>form.ms+36*3600000);
    assert.ok(time>Date.UTC(year,1,6)&&time<Date.UTC(year+1,1,1));
    if(+m[1]===year+1)next++;
    let best=Infinity, at;
    for(let month=1;month<=12;month++){
      const t=Date.UTC(year,month,15,4);
      if(t<=form.ms+36*3600000)continue;
      const lon=Astronomy.Ecliptic(Astronomy.GeoVector(planet,new Date(t),true)).elon;
      if(t===time)assert.ok(e.fact.includes(Astro.format(lon)));
      for(const natal of targets)for(const angle of [0,60,90,120,180,240,270,300]){
        const diff=Math.abs((lon-natal-angle+900)%360-180);
        if(diff<best){best=diff;at=t;}
      }
    }
    if(best<=2){
      assert.equal(at,time);
      assert.ok(e.fact.includes('偏差'+best.toFixed(2)+'°'));
      matches++;
    }else{
      assert.match(e.fact,/样本中未见/);
      fallback++;
    }
  }
}
for(let i=0;i<199;i++){
  const year=1901+i;
  const ms=Date.UTC(year-(i%5===0?0:i%47),i%5===0?11:i%12,i%5===0?31:8,i%24,17);
  test({...x,ms,date:new Date(ms).toISOString().slice(0,10),lat:-72+13*i%144,lon:33*i%360-180},year);
}
assert.ok(fallback&&matches&&next);
console.log({years:199,max,matches,fallback,next});
