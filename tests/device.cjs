const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const dist=file=>fs.readFileSync(path.join(__dirname,'../dist/'+file+'.js'),'utf8')
const device=dist('inference-worker').replace(/^import .*$/m,'')
const local=dist('local-reading')
const ctx=vm.createContext({self:{}})
vm.runInContext(device,ctx)
const scenes=vm.runInContext('scenes',ctx)
const keys=Array.from(local.matchAll(/(B\d+W\d+):\[/g),m=>m[1])
assert.equal(keys.length,29)
assert.deepEqual(Object.keys(scenes).sort(),keys.sort())
const x={key:'B1W3',title:'岗位期待下的取舍',action:'检查对验收的影响'}
const ok='如果当时没有省掉同事复核，那些在验收阶段发现的问题能否在原先的复核清单里找到？'
assert.ok(ctx.valid(ok,x))
for(const bad of ['必然','稳赚','伤官','木星','[W3]','<script>','股票','2027年'])assert.ok(!ctx.valid(bad+ok,x))
assert.ok(!ctx.valid(ok,{key:'B6W7',title:'分工',action:'听听对方的需求'}))
console.log('Passed 29 paired scenes, case relevance and prediction exclusions')

assert.deepEqual(Object.keys(vm.runInContext('alternatives',ctx)).sort(),keys.sort())

assert.ok(!ctx.valid('这说明赶工影响验收，为什么你不愿意复核？',x))
