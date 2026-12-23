const vm=require('node:vm'),fs=require('node:fs')
const read=f=>fs.readFileSync(require('node:path').join(__dirname,'../dist',f),'utf8')
const html=read('index.html')
const nodes={}
const get=s=>nodes[s]??={value:'',style:{},elements:{city:{}},innerHTML:'',textContent:'',focus(){},classList:{toggle(){},add(){},remove(){}},querySelector:get,querySelectorAll:()=>[],addEventListener(){},setAttribute(){},showModal(){},dataset:{act:'filter:全部'}}
const storage=new Map()
const ctx=vm.createContext({crypto,Intl,document:{documentElement:get('html'),querySelector:get,querySelectorAll:()=>[],addEventListener(){}},
 addEventListener(){},scrollTo(){},location:{hash:'',protocol:'file:'},setInterval(){},setTimeout(){},clearTimeout(){},navigator:{},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},history:{pushState(){}},FormData:class{entries(){return [['tag',''],['date',''],['time','']]}}})
ctx.window=ctx
const run=s=>vm.runInContext(s,ctx)
for (const [,f] of html.matchAll(/<script src="(.*?)"/g))run(read(f))
const translate=run('GXLocale.translate'),current=new Map()
const readings={}
function test(n,command){
 for(const i in nodes){nodes[i].textContent='';nodes[i].innerHTML=''}
 run(command)
 let all=[]
 for(const node of Object.values(nodes)){
 let parts=(node.innerHTML+' '+node.textContent).replace(/<button [^>]+class="locale".*?<\/button>/g,'')
 all.push(...parts.split(/<[^>]*>/), ...Array.from(parts.matchAll(/(?:placeholder|title|aria-label)="([^"]+)"/g),s=>s[1]))
 }
 const lines=Array.from(new Set(all.map(s=>s.trim()).filter(s=>/[\u3400-\u9fff]/.test(s))))
 readings[n]=lines.map(v=>{const t=translate(v);if(/[\u3400-\u9fff]|undefined|NaN/.test(t)&&!current.has(v))current.set(v,[n,t]);return t})
}
test('home','home();header()')
test('editions','GXEditions.open()')
for(const v of ['paper','lacquer','onyx'])test('home-'+v,'GXEditions.choose("'+v+'")')
test('help','help()')
test('sky','skyModal()')
for(const id of run('Object.keys(titles)'))test(id+'-form','route("'+id+'")')
test('mei','route("meihua");dvMake(true)')
test('yi','route("yi",{type:"yi",id:"old",name:"山水蒙",desc:"",input:{question:"",lines:[8,7,9,6,6,8],date:"2026-12-10",time:"15:50"}})')
test('tarot','route("tarot",{type:"tarot",name:"三张牌阵",desc:"",input:{draw:[{id:2,rev:false},{id:7,rev:true},{id:46,rev:false}]}})')
test('dice','route("dice",{type:"dice",input:{faces:[4,1,8]}})')
test('combined','page="ai";jointAction("jointSample")')
test('aiMethod','jointMethod()')
test('device','askDevice()')
for(const id of ['qimen','bazi','astro'])test(id,'route("'+id+'",{type:"'+id+'",id:"1",name:title("'+id+'"),desc:"",input:current.input})')
for(let i=0;i<12;i++)test('article'+i,'bookAction("article",'+i+')')
for(let i=0;i<64;i++)test('hex'+i,'bookAction("hex",'+i+')')
for(let i=0;i<12;i++)test('sign'+i,'signText('+i+')')
for(let i=0;i<8;i++)test('trigram'+i,'selectTri('+i+')')
const assert=require('node:assert/strict')
assert.deepEqual(Array.from(current),[],'Missing or invalid English copy')
assert(readings.combined.includes('View evidence'))
assert(readings['astro-form'].includes('Beijing'))
assert(readings['qimen-form'].includes('Qi Men'))
assert(readings['tarot-form'].includes('Three cards'))
console.log('Checked '+Object.values(readings).flat().length+' interface and reading strings across '+Object.keys(readings).length+' views.')
