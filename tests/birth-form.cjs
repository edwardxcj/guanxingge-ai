// Regression coverage for the shared birth forms, independent of browser storage.
const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const scope=vm.createContext({
 Date,Intl,document:{},esc:String,lastForm:null,Astronomy:require('../dist/astronomy.js')
})
const run=code=>vm.runInContext(code,scope)
for(const id of ['cities','districts','locale','en-chart','time','charts','places']){
 run(fs.readFileSync(path.resolve(__dirname,'../dist/'+id+'.js'),'utf8'))
}
const {directory,reference,search}=run('GXPlaces')
for(const s of ['仙居 台州','xianju 浙江','浙江xianju','Xianju, Taizhou','仙居縣 Zhejiang']){
 assert.equal(search(s)[0]?.id,'331024',s)
}
assert.equal(directory('北京').region,'11')
assert.equal(directory('浙江省 · 台州市 · 仙居县').region,'331000')
assert.equal(directory('浙江省 · 台州市').region,'331000')
assert.equal(directory('江苏省 · 南京市 · 鼓楼区').region,'320100')
assert.equal(directory('悉尼').region,'world')
assert.equal(directory('自定义'),null)
assert.equal(reference('北京').lat,39.9042)
assert.equal(reference('北京市').lat,39.90278)
assert.equal(reference('浙江省 · 台州市 · 仙居县').lon,120.72458)

const {chartTarget:change,instants,chartClockInfo:preview}=scope
const drafts={}
const birth={tag:'Example',date:'2025-04-06',time:'02:20',zone:'Australia/Sydney',
 city:'悉尼',lon:151.2,lat:-33.86,year:'2029',gender:'female',solar:true,late:false,fold:'1'}
const times=instants(birth.date,birth.time,birth.zone)
assert.equal(times.length,2)
assert.match(preview(birth,times[0]),/UTC\+11:00/)
assert.match(preview(birth,times[1]),/UTC\+10:00/)
const astro=change(drafts,'ai','astro',{},birth)
const eastern=change(drafts,'astro','bazi',astro,{time:birth.time,fold:'1',solar:false,late:true})
assert.equal(eastern.solar,true)
assert.equal(eastern.late,false)
assert.equal(eastern.year,'2029')
assert.equal(eastern.gender,'female')
const question=change(drafts,'bazi','qimen',eastern,eastern)
assert.equal(question.tag,'')
assert.equal(question.fold,undefined)
assert.equal(question.zone,birth.zone)
const back=change(drafts,'qimen','ai',question,{tag:'New question',city:'上海',zone:'Asia/Shanghai',fold:undefined})
assert.equal(back.tag,birth.tag)
assert.equal(back.date,birth.date)
assert.equal(back.city,birth.city)
assert.equal(back.fold,'1')
assert.equal(change(drafts,'ai','qimen',back,back).tag,'New question')
const modified=change({},'ai','bazi',{...birth,fold:'0',ms:times[0]},{...birth,fold:'1'})
assert.equal(modified.ms,undefined)
assert.equal(modified.fold,'1')
const night={date:'2001-01-02',time:'00:05:00',zone:'Asia/Shanghai',lon:87.6,solar:true}
const at=instants(night.date,night.time,night.zone)[0]
const adjustment=preview(night,at)
assert.match(adjustment,/2001-01-01/)
assert.match(adjustment,/真太阳时已跨日/)
assert.match(adjustment,/−02:\d\d:\d\d/)
for(const segment of adjustment.split(/<[^>]+>/)){
 assert.doesNotMatch(run('GXLocale.translate('+JSON.stringify(segment)+')'),/\p{Script=Han}/u)
}
assert.doesNotMatch(preview({...night,solar:false},at),/已跨日/)
assert.doesNotMatch(preview({...night,lon:''},at),/已跨日/)
console.log('Birth and Qi Men drafts, reference points, DST folds and solar date rollover verified.')
