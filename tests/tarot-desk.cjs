const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const read=n=>fs.readFileSync(path.resolve(__dirname,'../dist',n),'utf8')
const nodes={}, $=s=>nodes[s]??={value:'3',checked:false,focus(){},addEventListener(){},setAttribute(k,v){this[k]=v}}
const app={innerHTML:''}
let detail=''
const c=vm.createContext({app,current:null,$,window:{scrollTo(){}},crypto:require('node:crypto').webcrypto,notify:assert.fail,
 esc:t=>String(t).replaceAll('<','&lt;'),resultTop:t=>t,btn:(a,t)=>'<button data-act="'+a+'">'+t+'</button>',showModal:(title,html)=>{detail=html}})
vm.runInContext(read('tarot.js'),c)
const act=k=>c.tarotAction('tarot-'+k),grid=$('.tr-grid')
const swipe=(dx,dy)=>{grid.ontouchstart({touches:[{clientX:100,clientY:100}]});grid.ontouchend({touches:[],changedTouches:[{clientX:100+dx,clientY:100+dy}]})}
c.tarotHome()
assert.equal((app.innerHTML.match(/tr-leaf/g)||[]).length,3)
$('#trAsk').value='问题 <script>alert(0)</script>'
act('shuffle')
assert.doesNotMatch(app.innerHTML,/<script>|tr-face|gxTarot/)
assert.equal((app.innerHTML.match(/tr-gilt/g)||[]).length,6)
swipe(90,2);assert.match(app.innerHTML,/第 13 \/ 13 组/)
swipe(-24,65);assert.match(app.innerHTML,/第 13 \/ 13 组/)
swipe(-80,2);assert.match(app.innerHTML,/第 1 \/ 13 组/)
act('new');assert.match(app.innerHTML,/问题 &lt;script>/);assert.doesNotMatch(app.innerHTML,/<script>|id="trRev" checked/)
act('shuffle')
grid.children=Array.from({length:6},(_,i)=>Object.assign($('.fake'+i),{lastElementChild:{}}))
act('pick0');act('pick1');act('pick3')
assert(grid.children[2].disabled)
assert.equal(grid.children[1].lastElementChild.textContent,'阻碍')
assert.equal($('[data-act="tarot-flip"]').disabled,false)
act('pick1')
assert.equal(grid.children[3].lastElementChild.textContent,'阻碍')
assert(!grid.children[2].disabled)
assert.equal($('[data-act="tarot-flip"]').disabled,true)
act('pick2');act('flip')
const result=app.innerHTML
assert.equal((result.match(/class="tr-front"/g)||[]).length,3)
act('inspect2')
assert.match(detail,/gxCloseup/)
assert.equal(app.innerHTML,result)
for(const name of ['gilt.jpg','tide.jpg','relic.jpg','song.woff2'])assert.ok(read(name).length>1024)
console.log('Deck interaction, touch paging, draft restore, undo, detail dialog and artwork OK.')

