const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const ctx=vm.createContext({document:{},Intl,esc:String})
const run=s=>vm.runInContext(s,ctx)
for(const name of ['cities','districts','locale','en-chart','places'])run(fs.readFileSync(require('node:path').join(__dirname,'../dist',name+'.js'),'utf8'))
const gx=run('GXPlaces')

const regions=gx.children('')
const all=regions.flatMap(r=>gx.children(r.id).flatMap(p=>[p,...gx.children(p.id)]))
assert.equal(regions.length,34)
assert.equal(all.length,3607)
assert.equal(new Set(all.map(p=>p.id)).size,all.length)
assert.equal(new Set(all.map(p=>p.key)).size,all.length)
assert.equal(all.filter(p=>/^\d{6}$/.test(p.id)&&p.id.endsWith('00')&&!p.id.endsWith('0000')).length,333)
assert.equal(all.filter(p=>/^\d{6}$/.test(p.id)&&!p.id.endsWith('00')).length,2847)
const world=gx.children('world')
assert.equal(world.length,92)
for(const p of [...all,...world]){
 assert(p.lat> -90&&p.lat<90&&p.lon> -180&&p.lon<180,p.id)
 assert(p.fullEN&&!/\p{Script=Han}|undefined/u.test(p.fullEN),p.id)
 assert.equal(run('GXLocale.translate('+JSON.stringify(p.key)+')'),p.fullEN)
}
for(const s of ['仙居','仙居县','仙居縣','xianju','XIANJU XIAN','Xiānjū','331024','浙江省台州市仙居县','浙江台州仙居','台州市仙居','台州仙居县','浙江省台州仙居县','Xianju County']){
 assert.equal(gx.search(s)[0]?.id,'331024',s)
}
for(const s of ['xj','xjx'])assert(gx.search(s).some(p=>p.id==='331024'))
assert(gx.children('33').find(p=>p.id==='331000'&&p.zh==='台州市'))
const xj=gx.children('331000').find(p=>p.id==='331024')
assert.equal(xj.key,'浙江省 · 台州市 · 仙居县')
assert.equal(xj.fullEN,'Xianju County, Taizhou, Zhejiang')
assert.equal(gx.search('朝阳区').length,2)
assert.equal(gx.search('鼓楼区').length,4)
for(const [name,id] of Object.entries({'北京市':'110000','上海浦东':'310115','神农架':'429021','西安':'610100','义乌':'330782','喀什市':'653101','岑岭':'653132','草湖市':'659013','和安':'653229','和康':'653228','两江新区':'500157','呼中区':'localhuzhong','长春朝阳':'220104'})){
 assert.equal(gx.search(name)[0]?.id,id,name)
}
for(const [area,count] of [['71',390],['81',19],['82',9]])assert.equal(all.filter(p=>p.region===area).length,count)
const el={city:{},lat:{},lon:{},zone:{}}
for(const [name,zone] of [['新竹县','Asia/Taipei'],['臺北市','Asia/Taipei'],['九龍城區','Asia/Hong_Kong'],['路氹','Asia/Macau'],['悉尼','Australia/Sydney'],['New York','America/New_York'],['仙居县','Asia/Shanghai']]){
 gx.apply(el,gx.search(name)[0]);assert.equal(el.zone.value,zone,name)
}
assert.equal(el.city.value,xj.key)
assert.equal(el.lat.value,28.84987)
assert.equal(el.lon.value,120.72458)
gx.apply(el,null)
assert.equal(el.city.value,'自定义')
assert.equal(el.zone.value,'Asia/Shanghai')
assert.equal(el.lat.value,'');assert.equal(el.lon.value,'')
assert.match(gx.field('北京',false),/出生城市/)
assert.match(gx.field(xj.key,true),/起局地点/)
assert.equal(gx.search('不存在的地方').length,0)
console.log('Location index and forms verified, including Xianju, homonyms and international time zones.')

