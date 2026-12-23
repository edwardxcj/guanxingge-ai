const assert = require('node:assert/strict');
require('../dist/cities.js');
assert.ok(Cities.length >= 120);
assert.equal(Cities.length, new Set(Cities.map(([name]) => name)).size);
for(const [name,tz,lat,lon] of Cities) {
  assert.ok(name.length >= 2 && /^[\u3400-\u9fff]+$/.test(name));
  assert.ok(Number.isFinite(lat) && Math.abs(lat)<90);
  assert.ok(Number.isFinite(lon) && Math.abs(lon)<=180);
  const fmt = new Intl.DateTimeFormat('zh-CN',{ timeZone:tz,hour:'numeric',minute:'numeric',hourCycle:'h23' });
  for(const ts of [Date.UTC(1970,0,1),Date.UTC(2025,6,1)]){
    assert.match(fmt.format(ts),/\d{1,2}:\d\d/);
  }
}
const timeIn=(city,ts) => new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:Cities.find(c=>c[0]===city)[1],hourCycle:'h23'}).format(ts);
for(const [city,jan,jul] of [['悉尼','11:00','10:00'],['乌鲁木齐','08:00','08:00'],['台北','08:00','08:00'],['伦敦','00:00','01:00'],['纽约','19:00','20:00'],['阿德莱德','10:30','09:30'],['加德满都','05:45','05:45']]){
  assert.equal(timeIn(city,Date.UTC(2025,0,1)),jan);
  assert.equal(timeIn(city,Date.UTC(2025,6,1)),jul);
}
console.log(Cities.length,'cities,',new Set(Cities.map(c=>c[1])).size,'time zones validated.');
