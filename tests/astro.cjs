const assert=require('node:assert/strict');
globalThis.Astronomy=require('../dist/astronomy.js');
require('../dist/astro.js');
const a=Astro.chart(Date.parse('1961-08-05T05:24:00Z'),21.3,-157.85);
const b=Astro.chart(Date.parse('1983-04-20T03:10:00Z'),-(30+59/60),150.25);
const convert=(deg,min,sec=0) => deg+(min+sec/60)/60;
function verify(name,chart,positions,retro){
 const result=[...chart.planets.map(p=>p.lon),chart.asc,chart.mc];
 const errs=result.map((lon,i)=>Math.abs(lon-convert(...positions[i]))*60);
 console.log(name,'longitude differences in arcminutes',errs.map(n=>n.toFixed(2)),Math.max(...errs));
 assert.ok(Math.max(...errs)<1.5);
 assert.deepEqual(chart.planets.filter(p=>p.retro).map(p=>p.key),retro);
 for(const asp of chart.aspects)assert.ok(Astro.aspectReading(asp) && !Astro.aspectReading(asp).includes('undefined'));
}
// https://alabe.com/chartservice/BarackObama-YearlyTrans%26Progs-DB.pdf#page=2
verify('Honolulu',a,[[132,32,52],[63,21,29],[122,19,53],[91,47,20],[172,34,35],[300,51,31],[295,19,50],[145,16,15],[218,36,20],[156,58,40],[318,3,56],[238,54,15]],['Jupiter','Saturn']);
// https://www.astrotheme.com/pdf/Miranda-Kerr-astrological-portrait.pdf#page=5
verify('Gunnedah',b,[[29,29],[116,18],[49,19],[67,49],[40,44],[250,6],[211,15],[248,33],[269,8],[208,6],[120,33],[47,52]],['Jupiter','Saturn','Uranus','Neptune','Pluto']);
assert.equal(Astro.sign(0),'白羊座');
assert.equal(Astro.sign(-0.001),'双鱼座');
assert.equal(Astro.sign(360),'白羊座');
assert.equal(Astro.format(29.999999),'白羊座 29°59′');
assert.equal(a.aspects[0].degree,60);
assert.deepEqual(a.planets.map(p=>p.house),[7,5,7,6,8,1,12,7,10,8]);
assert.throws(()=>Astro.chart(0,90,1),RangeError);
for(const key of [...a.planets.map(p=>p.key),'Asc','MC']){
 for(let i=0;i<12;i++){
   const text=Astro.reading(key,i*30,i+1);
   assert.ok(text && !text.includes('undefined'));
 }
}
for(let i=0;i<300;i++){
 const date=new Date(Date.UTC(1900+(37*i)%201,i%12,1+i%28,i%24,31*i%60));
 const lat=-88+((i*17)%177);
 const lng=-180+((i*53)%360);
 const c=Astro.chart(date.getTime(),lat,lng);
 const A=Astronomy;
 const obs=new A.Observer(lat,lng,0);
 const rotation=A.CombineRotation(A.Rotation_ECT_EQD(date), A.Rotation_EQD_HOR(date,obs));
 function horizontal(lon){
   const eq=A.VectorFromSphere(new A.Spherical(0,lon,1), date);
   return A.RotateVector(rotation,eq);
 }
 const asc=horizontal(c.asc),mc=horizontal(c.mc);
 assert.ok(Math.abs(asc.z)<1e-10 && asc.y<0);
 assert.ok(Math.abs(mc.y)<1e-10);
 for(const p of c.planets){
   assert.ok(p.lon>=0&&p.lon<360&&p.house>=1&&p.house<=12&&Math.abs(p.speed)<16);
 }
}
console.log('Passed 300 charts and 144 placements.');
