const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path')
const base=path.join(__dirname,'../dist')
const read=f=>fs.readFileSync(path.join(base,f),'utf8')
const oldPrefs=[['guanxing:theme:v1','k'],['guanxing:still:v1','1']]
const store=new Map(oldPrefs),requests=[],nodes={},events={},calls=[]
let focused
function select(s){
 if(!nodes[s]){
  const classes=new Set()
  nodes[s]={
   addEventListener(){},querySelector:select,focus(){focused=this},
   setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},
   style:{},dataset:{},value:'',innerHTML:'',
   classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),toggle(k,on){if(on)classes.add(k);else classes.delete(k)},contains(k){return classes.has(k)}}
  }
 }
 return nodes[s]
}
const root=select('html')
const context=vm.createContext({
 document:{documentElement:root,querySelector:select,querySelectorAll:()=>[],addEventListener:(kind,fn)=>events[kind]=fn},
 addEventListener(){},dispatchEvent(e){calls.push(e.type)},Event,
 scrollTo(){},setInterval(){},clearTimeout(){},setTimeout(){},
 crypto,Intl,location:{hash:'',protocol:'file:'},history:{pushState(){}},
 localStorage:{getItem:k=>{requests.push(k);return store.get(k)||null},setItem:(k,v)=>{requests.push(k);store.set(k,v)}}
})
context.window=context
// Render navigation with a camera spy. WebGL and real pointer handling are
// exercised separately, not simulated by the DOM stub.
const camera={mount(el,p){assert.equal(el,select('.orreryStage'));calls.push('mount:'+p)},
 stop(){calls.push('stop')},zoom(n){calls.push('zoom:'+n)},reset(){calls.push('reset')},pause(v){calls.push('pause:'+v)}}
Object.defineProperty(context,'GXOrrery',{get:()=>camera,set(){},configurable:true})
const run=s=>vm.runInContext(s,context)
const standalone=process.argv[2]
const html=standalone?fs.readFileSync(standalone,'utf8'):read('index.html')
assert.doesNotMatch(html,/themePicker|starView|theme-fx\.js|armillary\.js|拖动旋转|切换主题/)
if(standalone){
 assert(!html.includes('script src="')&&!html.includes('link rel="stylesheet"'))
 assert(html.includes('data:font/woff2;base64,'))
 assert(html.includes('data:image/jpeg;base64,')&&html.includes('data:font/ttf;base64,'))
 for(const [,s] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))run(s)
}
else{
 assert.match(html,/src="orrery\.js"/)
 const ui=['app.js','themes.js','themes.css','theme-pages.css'].map(read).join('\n')
 assert.doesNotMatch(ui,/data-theme\b|themeToggle|themePicker|starView|GXWeather|GXScene|切换主题|拖动旋转|guanxing:(theme|still):|art-[aklfd]\.jpg|arches\.jpg/)
 assert.match(ui,/--landscape:url\(onyx\.jpg\)/)
 assert.match(ui,/\.isViewing \.orreryView\{position:fixed/)
 for(const [,src] of html.matchAll(/<script src="([^"]+)"/g))run(read(src))
}
const press=act=>{
 const button=select('button:'+act)
 button.dataset.act=act
 events.click({target:{closest:()=>button}})
 return button
}
const order=['梅花易数','六爻','星盘','占星骰子','塔罗牌','奇门遁甲']
const labels=()=>select('#app').innerHTML
const head=()=>select('#siteHeader').innerHTML
assert.deepEqual(Array.from(run('nav.map(title)')),order)
assert.deepEqual([...labels().matchAll(/class="portalName">([^<]+)</g)].map(m=>m[1]),order)
assert.match(labels(),/曜石金轮 · 黑金星仪/)
assert.match(labels(),/联合解盘/)
assert.doesNotMatch(labels(),/class="no"/)
assert.equal((labels().match(/class="engraving"/g)||[]).length,6)
assert.match(head(),/class="crest"/)
assert.match(head(),/data-act="language"/)
assert.match(labels(),/class="crossing"/)
assert.equal(root.lang,'zh-CN')
const frameCount=calls.length
press('language')
assert.equal(root.lang,'en')
assert.equal(store.get('guanxing:language:v1'),'en')
assert.deepEqual(order.map(run('GXLocale.text')),['Plum Blossom','Six Lines','Birth Chart','Astro Dice','Tarot','Qi Men'])
press('language')
assert.equal(root.lang,'zh-CN')
assert.equal(calls.length,frameCount)
assert.match(labels(),/全屏观赏/)
assert.match(labels(),/class="orreryHit" aria-label="旋转黑金星仪"/)
assert.doesNotMatch(labels()+head(),/飞天拾梦|雪夜鹿鸣|霓虹夜雨|松风鹤影|琉璃星门|拖动|3D 观星台|undefined/)
assert.match(head(),/八字排盘/)
assert.match(head(),/data-act="editions"/)
assert.equal(root.dataset.edition,'onyx')
assert.match(head(),/我的记录/)
assert.match(head(),/data-act="sound"/)
assert.equal(calls.at(-1),'mount:false')
assert.equal(root.dataset.page,'home')
const hero=select('.themeHero')
const isOpen=()=>hero.classList.contains('isViewing')&&root.classList.contains('orreryOpen')
const pause=press('scenePause')
assert.equal(pause['aria-label'],'继续自转')
const trigger=press('orbitView')
assert.ok(isOpen())
assert.equal(select('.orreryView')['aria-modal'],'true')
assert.equal(focused,select('.orreryExit'))
press('orbitIn');press('orbitOut');press('orbitReset');press('scenePause')
assert.equal(pause['aria-label'],'暂停自转')
assert.deepEqual(calls.slice(-6),['pause:true','resize','zoom:1','zoom:-1','reset','pause:false'])
events.keydown({key:'Escape',preventDefault(){}})
assert.ok(!isOpen())
assert.equal(focused,trigger)
press('orbitView');press('orbitExit')
assert.ok(!isOpen())
assert.equal(calls.filter(x=>x.startsWith('mount:')).length,1)
press('orbitView')
for(const id of ['meihua','yi','dice','tarot']){
 press('go:'+id)
 assert.ok(!isOpen())
 assert.equal(run('page'),id)
 assert.equal(root.dataset.page,id)
 assert(labels().includes(run('title(page)')))
 assert(!labels().includes('undefined'))
 assert.match(head(),/data-act="editions"/)
}
press('go:meihua')
press('dvExample')
assert.match(labels(),/起卦依据/)
assert.match(labels(),/体用与五行/)
press('save')
press('go:records')
assert.match(labels(),/观梅占/)
press('open:0')
assert.equal(run('page'),'meihua')
const records=store.get('guanxing:local:v1')
assert.match(labels(),/已保存/)
assert.match(labels(),/起卦依据/)
run('route("yi",{type:"yi",id:"old",name:"旧卦",desc:"旧记录",input:{question:"",lines:[8,7,9,6,6,8]}})')
assert.match(labels(),/旧记录/)
assert.match(labels(),/世应/)
assert(!labels().includes('undefined'))
run("page='ai';jointAction('jointSample')")
assert.equal((labels().match(/class="citePair"/g)||[]).length,8)
for(const pair of labels().matchAll(/<details class="citePair">(.*?)<\/details>/g)){
 assert.equal((pair[1].match(/class="basis"/g)||[]).length,2)
 assert.match(pair[1],/B[0-9]+　八字/)
 assert.match(pair[1],/W[0-9]+　星盘/)
}
press('go:home')
assert.match(labels(),/黑金星仪/)
assert.equal(calls.at(-1),'mount:false')
assert.equal(store.get('guanxing:local:v1'),records)
for(const [key,value] of oldPrefs){
 assert.equal(store.get(key),value)
 assert(!requests.includes(key))
}
const ed=select('#editionDialog')
ed.showModal=()=>ed.open=true
ed.close=()=>ed.open=false
press('editions')
assert.ok(ed.open)
assert.equal((ed.innerHTML.match(/class="edOption"/g)||[]).length,3)
assert.match(ed.innerHTML,/曜石金轮.*天工.*漆夜/)
press('edition:paper')
assert.equal(ed.open,false)
assert.equal(root.dataset.edition,'paper')
assert.match(labels(),/天工 · 铜版星仪/)
assert.match(labels(),/class="printSheet"/)
press('go:meihua')
const work=labels()
press('editions')
press('edition:lacquer')
assert.equal(labels(),work)
assert.equal(store.get('guanxing:edition:v2'),'lacquer')
press('go:home')
assert.match(labels(),/漆夜 · 朱砂星仪/)
assert.match(labels(),/class="cinnabar"/)
press('edition:constructor')
assert.equal(root.dataset.edition,'lacquer')
press('edition:onyx')
assert.match(labels(),/曜石金轮 · 黑金星仪/)
assert.equal(store.get('guanxing:local:v1'),records)
console.log('OK: three editions, black-gold home, fullscreen, camera controls, keyboard, six categories, saved and legacy records, joint evidence'+(standalone?' (offline)':''))
