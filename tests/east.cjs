// node tests/east.cjs   (no package installation required)
const assert = require('node:assert/strict');
Object.assign(globalThis, require('../dist/lunar.js'));
require('../dist/east.js');
const at = (d,t,late=true) => East.qimen(d,t,Date.parse(d+'T'+t+'+08:00'),late);
const gz = r => r.pillars.map(p=>p.gz).join(' ');

// HKO 2024 almanac, Lichun 4 February 16:27 UTC+8.
// https://www.hko.gov.hk/tc/gts/astron2024/files/HKO_almanac_2024.pdf
const before = at('2024-02-04','16:26');
const after = at('2024-02-04','16:28');
assert.equal(gz(before), '癸卯 乙丑 戊戌 庚申');
assert.equal(gz(after), '甲辰 丙寅 戊戌 庚申');
assert.equal(before.term,'大寒');
assert.equal(after.term,'立春');
assert.equal(before.nextStart,after.termStart);
assert.equal(after.termStart.slice(0,16),'2024-02-04 16:27');
assert.equal(after.lunar,'二〇二三年腊月廿五');
assert.equal(at('2024-02-10','11:00').lunar,'二〇二四年正月初一');
assert.equal(at('2024-12-26','00:00').pillars[2].gz,'甲子');
assert.equal(at('2024-12-25','23:00',false).pillars[2].gz,'癸亥');
assert.equal(at('2024-12-25','23:00').pillars[2].gz,'甲子');
assert.equal(at('2024-12-25','23:00',false).pillars[3].gz,'甲子');
assert.equal(at('2024-12-25','23:00').pillars[3].gz,'甲子');
assert.throws(()=>at('2023-02-29','23:00'));

// Same UTC instant, different civil time. In Sydney, DST was UTC+11.
const east = East.bazi('2024-02-04','19:26',Date.parse('2024-02-04T08:26Z'));
const west = East.bazi('2024-02-03','22:28',Date.parse('2024-02-04T08:28Z'));
assert.equal(gz(east), '癸卯 乙丑 戊戌 壬戌');
assert.equal(gz(west), '甲辰 丙寅 丁酉 辛亥');

// Published chart https://www.huidinglaoshi.com/article/go-qimen-zhifu-zhishi
const yang = at('1990-12-25','10:00');
assert.equal(gz(yang),'庚午 戊子 甲子 己巳');
assert.equal(yang.ju,1);
assert.deepEqual([yang.chief,yang.chiefNum,yang.envoy,yang.envoyNum],['天蓬',2,'休门',6]);
assert.deepEqual(yang.palaces.map(p=>p.sky+p.earth+p.door+p.star+p.spirit),[
  '丁辛景门天柱九地','癸乙死门天心九天','戊己惊门天蓬值符',
  '己壬庚杜门天芮禽玄武','壬','丙丁开门天任螣蛇',
  '乙丙伤门天英白虎','辛戊生门天辅六合','庚癸休门天冲太阴'
]);
// 张志春奇门遁甲高级班笔记 例九
const yin = at('2002-10-05','07:30');
assert.equal(gz(yin), '壬午 己酉 丙午 壬辰');
assert.deepEqual([yin.ju,yin.chief,yin.envoy,yin.void],[-4,'天芮','死门','午未']);

// Test each of the 1,080 possible Qimen boards at least once, covering all
// combinations of the 18 ju and 60 sexagenary hours, plus all 24 terms.
const allBoards = new Set(), allTerms = new Set(), allGods = new Set();
const zi = Date.parse('2024-12-26T00:00Z');
const branches = '子丑寅卯辰巳午未申酉戌亥';
const stems = '甲乙丙丁戊己庚辛壬癸';
let n = 0;
for (let day = 0; day < 365; day++) {
  const date = new Date(zi + day*86400000).toISOString().slice(0,10);
  for (let h = 0; h < 12; h++) {
    const r = at(date, String(2*h).padStart(2,'0')+':15');
    ++n;
    assert.equal(r.pillars[2].gz,stems[day%10]+branches[day%12]);
    assert.equal(r.pillars[3].gz,stems[(day*2+h)%10]+branches[h]);
    for (const p of r.pillars) {
      assert.equal(p.hidden.length,p.hiddenGods.length);
      assert.ok(p.nayin && p.void);
      if (p.god !== '日主') allGods.add(p.god);
      p.hiddenGods.forEach(g=>allGods.add(g));
    }
    assert.equal(Object.values(r.counts).reduce((a,b)=>a+b),8);
    assert.ok(r.ju && Math.abs(r.ju)<=9);
    allBoards.add(r.ju+':'+r.pillars[3].gz);
    allTerms.add(r.term);
    assert.equal(new Set(r.palaces.map(p=>p.earth)).size,9);
    assert.equal(new Set(r.palaces.map(p=>p.sky).join('')).size,9);
    assert.equal(new Set(r.palaces.map(p=>p.star).filter(Boolean)).size,8);
    assert.equal(new Set(r.palaces.map(p=>p.door).filter(Boolean)).size,8);
    assert.equal(new Set(r.palaces.map(p=>p.spirit).filter(Boolean)).size,8);
    const chief = r.palaces.find(p=>p.num===r.chiefNum);
    const envoy = r.palaces.find(p=>p.num===r.envoyNum);
    assert.equal(chief.spirit,'值符');
    assert.ok(chief.sky.includes(r.xun[2]));
    assert.ok(chief.star.includes(r.chief[1]));
    assert.equal(envoy.door,r.envoy);
  }
}
assert.equal(allBoards.size,1080);
assert.equal(allTerms.size,24);
assert.equal(allGods.size,10);
console.log('Passed boundary, time zone, chart and structural tests ('+n+' times, '+allBoards.size+' distinct boards).');

// Verify the adapter at every library-defined boundary across the supported
// years. This checks transitions, not independent astronomical accuracy.
let transitions=0;
function inChina(ms) {
  const cn=new Date(ms+8*3600000).toISOString();
  return East.bazi(cn.slice(0,10),cn.slice(11,19),ms);
}
for (let year=1900;year<=2100;year++) {
  const table=Solar.fromYmd(year,6,1).getLunar().getJieQiTable();
  for (const instant of Object.values(table)) {
    if (instant.getYear()!==year) continue;
    const ms=Date.parse(instant.toYmdHms().replace(' ','T')+'+08:00');
    const a=inChina(ms-1000), b=inChina(ms);
    assert.equal(a.nextTerm,b.term);
    assert.notEqual(a.term,b.term);
    assert.equal(a.pillars[0].gz!==b.pillars[0].gz,b.term==='立春');
    assert.equal(a.pillars[1].gz!==b.pillars[1].gz,'立春惊蛰清明立夏芒种小暑立秋白露寒露立冬大雪小寒'.includes(b.term));
    transitions++;
  }
}
assert.equal(transitions,4824);
console.log('Passed all '+transitions+' library term transitions in 1900–2100.');
