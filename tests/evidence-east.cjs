// node tests/evidence-east.cjs
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ctx=vm.createContext({});
for(const src of ['lunar','east','cities','astronomy','time','evidence-east']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/'+src+'.js'),'utf8'),ctx);
}
const input=(date,time='10:00',zone='+08:00')=>({ms:Date.parse(date+'T'+time+zone),date,time,solar:false,late:true,zone:'Asia/Shanghai',lat:39.9042,lon:116.4074,tag:'仅用于隐私检查',city:'北京'});
let total=0,max=0;
function check(x,y,g='none'){
  const r=ctx.eastEvidence(x,y,g);
  total++;
  const rows=Object.values(r).flat();
  assert.deepEqual(Object.keys(r),['career','money','love','year']);
  for(const group of Object.values(r)) assert.ok(group.length>=2&&group.length<=4);
  assert.equal(rows.length,g==='none'?10:11);
  assert.equal(new Set(rows.map(k=>k.id)).size,rows.length);
  for(const row of rows){
    assert.match(row.id,/^B\d+$/);
    for(const k of ['fact','rule','reading','check']){
      const t=row[k]; assert.ok(typeof t==='string'&&t.length>0&&t.length<=90,t);
      max=Math.max(max,t.length);
      assert.doesNotMatch(t,/undefined|null|NaN|仅用于隐私检查|北京|男|女|性别|Asia|116\.4074|39\.9042/);
      assert.ok(!t.includes(x.date));
    }
  }
  return r;
}
const x=input('1990-12-25');
const r=check(x,2026,'male');
assert.match(r.career[0].fact,/甲木.*月支子本气为癸水.*正印/);
assert.match(r.career[1].fact,/七杀见于年干庚、时支巳藏庚/);
assert.match(r.money[0].fact,/正财见于时干己.*偏财见于月干戊/);
assert.match(r.love[1].fact,/年支午六冲.*月支子同支/);
assert.match(r.year[0].fact,/丙午.*2026年2月4日.*2027年2月4日/);
assert.match(r.year[1].fact,/丙火为食神.*丁（伤官）、己（正财）/);
assert.match(r.year[2].fact,/月支子、日支子六冲/);
assert.match(r.year[3].fact,/壬辰运.*偏印.*2024年11月/);
assert.match(check(x,2024,'male').year[3].fact,/2024年11月交运.*辛卯运.*壬辰运/);
assert.match(check(x,2026,'female').year[3].fact,/2026年11月交运.*乙酉运.*甲申运/);
assert.match(check(x,1991,'female').year[3].fact,/尚未起运/);
assert.equal(check(x,2026).year.length,3);
const night=input('2024-12-25','23:01');
assert.match(check(night,2025).career[0].fact,/甲木/);
assert.match(check({...night,late:false},2025).career[0].fact,/癸水/);
assert.match(check({...night,solar:true},2025).career[0].fact,/癸水/);
assert.match(check(input('2024-02-04','16:26'),2024).career[0].fact,/月支丑/);
assert.match(check(input('2024-02-04','16:28'),2024).career[0].fact,/月支寅/);
assert.match(check(input('1900-01-01'),2099,'male').year[0].fact,/2100年/);
assert.throws(()=>check(x,1989));assert.throws(()=>check(x,2100));
for(let i=0;i<900;i++){
  const d=new Date(Date.UTC(1900,0,1)+i*79*86400000).toISOString().slice(0,10);
  const f=input(d,String(i%24).padStart(2,'0')+':19');
  check(f,Math.min(2099,+d.slice(0,4)+1+(i%53)),['none','male','female'][i%3]);
}
console.log('八字证据通过 '+total+' 组测试，字段最大长度 '+max+'。');
