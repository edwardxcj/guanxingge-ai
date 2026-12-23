const assert = require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
globalThis.Astronomy=require('../dist/astronomy.js')
require('../dist/cities.js')
vm.runInThisContext(fs.readFileSync(__dirname+'/../dist/time.js','utf8'))
assert.throws(()=>instants('2025-10-05','02:20','Australia/Sydney'))
const x=instants('2025-04-06','02:20','Australia/Sydney')
assert.equal(x.length,2)
assert.equal(x[1]-x[0],3600000)
assert.equal(instants('2025-02-09','10:20','Asia/Shanghai')[0],Date.parse('2025-02-09T02:20Z'))
for(const [n,z] of Cities)for(const date of ['2026-04-17','1990-12-25','1900-01-01','2100-12-31']){
let t=instants(date,'01:00:00',z)[0]
assert.equal(stamp(t,z).date,date)
}
for(let i=0;i<500;i++){
 let ms=Date.UTC(2025,0,i+1,0,0),lon=(i*9.33)%360-180
 let sun=solarClock(ms,lon)
 const approx=ms+lon*4*60000
 assert(Math.abs(Date.parse(sun.date+'T'+sun.time+'Z')-approx)<17*60*1000)
}
console.log('Time zone and apparent solar time checks passed.')
