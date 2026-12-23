'use strict'
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
Object.assign(globalThis,require('../dist/lunar.js'))
for(const f of ['yi','yao','books','divine'])vm.runInThisContext(fs.readFileSync(__dirname+'/../dist/'+f+'.js','utf8'))
const d={date:'2025-01-16',time:'16:00',method:'time'}
const flower=Divine.mei(d)
assert.deepEqual([flower.year,flower.c.month,flower.c.day,flower.hour,flower.a,flower.b],[5,12,17,9,34,43])
assert.deepEqual([flower.primary.full,flower.mutual.full,flower.changed.full,flower.pos],['泽火革','天风姤','泽山咸',1])
assert.deepEqual([flower.base.label,flower.end.label],['用克体','用生体'])
const obj=Divine.mei({...d,method:'object',first:8})
assert.deepEqual([obj.primary.full,obj.pos],['地天泰',5])
const dual=Divine.mei({...d,method:'pair',first:8,second:16})
assert.deepEqual([dual.primary.full,dual.pos,dual.changed.full],['坤为地',6,'山地剥'])
for(const first of [-1,0,1.23,1e9])assert.throws(()=>Divine.mei({...d,method:'pair',first,second:1}))
for(const date of ['2025-02-29','1899-01-01','2101-01-01'])assert.throws(()=>Divine.calendar({...d,date}))
const leap=Divine.calendar({...d,date:'2025-07-25'})
assert.ok(leap.leap&&leap.month===6)
const lunar={date:'2024-02-10',time:'23:00'}
assert.equal(Divine.calendar(lunar).dayGz,'甲辰')
assert.equal(Divine.calendar({...lunar,late:true}).dayGz,'乙巳')
assert.equal(Divine.calendar(lunar).hour,'子')
const palaces={
 乾:[1,44,33,12,20,23,35,14], 坤:[2,24,19,11,34,43,5,8],
 震:[51,16,40,32,46,48,28,17],巽:[57,9,37,42,25,21,27,18],
 坎:[29,60,3,63,49,55,36,7],离:[30,56,50,64,4,59,6,13],
 艮:[52,22,26,41,38,10,61,53],兑:[58,47,45,31,39,15,62,54]
}
const all=new Set()
for(const [name,nums] of Object.entries(palaces))nums.forEach((num,index)=>{
 const h=Yi.hexagrams[num-1], lines=h.lines.map(v=>v?7:8)
 const {p,rows,c}=Divine.six({lines})
 assert.equal(c,null)
 assert.equal(p.name,name)
 assert.equal(p.shi,[6,1,2,3,4,5,4,3][index])
 assert.equal(Math.abs(p.shi-p.ying),3)
 assert.equal(new Set(rows.flatMap(r=>[r.kin,...(r.hidden?[r.hidden.kin]:[])])).size,5)
 assert.ok(rows.every(r=>!r.spirit&&!r.empty&&!r.broken&&!r.change))
 all.add(num)
})
assert.equal(all.size,64)
const first=Divine.six({...lunar,lines:[9,9,9,9,9,9]})
assert.equal(first.c.empty,'寅卯')
assert.deepEqual(first.rows.map(r=>r.gz),['甲子','甲寅','甲辰','壬午','壬申','壬戌'])
assert.deepEqual(first.rows.map(r=>r.spirit),['青龙','朱雀','勾陈','螣蛇','白虎','玄武'])
assert.equal(first.rows[1].empty,true)
assert.equal(first.rows[4].broken,true)
assert.deepEqual(first.rows.map(r=>r.kin),['子孙','妻财','父母','官鬼','兄弟','父母'])
assert.deepEqual(first.rows.map(r=>r.change.gz),['乙未','乙巳','乙卯','癸丑','癸亥','癸酉'])
assert.equal(first.rows[0].change.kin,'父母')
const gou=Divine.six({...d,lines:[8,7,7,7,7,7]})
assert.equal(gou.rows[1].hidden.gz,'甲寅')
assert.equal(gou.rows[1].hidden.kin,'妻财')
for(let j=0;j<4096;j++){
 const lines=Array.from(j.toString(4).padStart(6,'0'),n=>+n+6)
 const {rows,changed}=Divine.six({lines})
 const check=Divine.six({lines:changed.lines.map(v=>v?7:8)})
 for(const [i,r] of rows.entries()){
  assert.equal(!!r.change,[6,9].includes(lines[i]))
  if(r.change)assert.equal(r.change.gz,check.rows[i].gz)
 }
}
Object.assign(globalThis,{app:{},window:{scrollTo(){}},esc:x=>x,btn:()=>'',note:x=>x,ext:()=>'',resultTop:n=>n})
meihuaResult({input:d,name:'观梅占'})
assert.match(app.innerHTML,/泽山咸/)
assert.doesNotMatch(app.innerHTML,/undefined|NaN/)
yiResult({input:{lines:[8,7,7,7,7,7]},name:'旧记录'})
assert.match(app.innerHTML,/旧记录没有起卦日期/)
yiResult({input:{...d,lines:[7,7,7,7,7,7]},name:'乾'})
assert.match(app.innerHTML,/旬空/)
assert.doesNotMatch(app.innerHTML,/undefined|NaN/)
console.log('梅花易数古例、历法和输入边界、京房八宫、4096 组动变及记录回读通过。')
