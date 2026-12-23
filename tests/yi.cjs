const assert=require('node:assert/strict');
require('../dist/yi.js');
const {cast,read,hexagrams,trigrams}=Yi;
const orderedNames='乾 坤 屯 蒙 需 讼 师 比 小畜 履 泰 否 同人 大有 谦 豫 随 蛊 临 观 噬嗑 贲 剥 复 无妄 大畜 颐 大过 坎 离 咸 恒 遁 大壮 晋 明夷 家人 睽 蹇 解 损 益 夬 姤 萃 升 困 井 革 鼎 震 艮 渐 归妹 丰 旅 巽 兑 涣 节 中孚 小过 既济 未济'.split(' ');
assert.deepEqual(hexagrams.map(h=>h.name),orderedNames);
assert.deepEqual(trigrams.map(t=>t.name).join(''),'离坤兑乾坎艮震巽');
const order = ['111','110','101','100','011','010','001','000'];
const indexes = [
   [1,43,14,34,9,5,26,11],
   [10,58,38,54,61,60,41,19],
   [13,49,30,55,37,63,22,36],
   [25,17,21,51,42,3,27,24],
   [44,28,50,32,57,48,18,46],
   [6,47,64,40,59,29,4,7],
   [33,31,56,62,53,39,52,15],
   [12,45,35,16,20,8,23,2]
];
for(let i=0;i<8;++i) for(let j=0;j<8;++j){
 const num=indexes[i][j],hex=hexagrams[num-1];
 assert.equal(hex.lines.join(''),order[i]+order[j]);
 assert.equal(hex.lower,'乾兑离震巽坎艮坤'[i]);
 assert.equal(hex.upper,'乾兑离震巽坎艮坤'[j]);
 assert.equal(hex.advice.split('。').length,3);
}
const pairs = new Set();
for(let n=0;n<4096;++n){
 const lines=Array.from(n.toString(4).padStart(6,'0'), x=>+x+6);
 const {primary,changed,moving}=read(lines);
 assert.ok(primary); assert.ok(changed);
 assert.deepEqual(primary.lines,lines.map(n=>[7,9].includes(n)?1:0));
 assert.deepEqual(changed.lines,lines.map(n=>[8,9].includes(n)?0:1));
 for(let i=0;i<6;++i) assert.equal(moving.includes(i+1),primary.lines[i]!==changed.lines[i]);
 pairs.add(primary.num+','+changed.num);
}
assert.equal(pairs.size,4096);
for(const invalid of [null, Array(6), [],[6,6,6,6,6,6,6],[6,7,8,6,7,'8'],[6,6,6,6,6,10]]) assert.throws(()=>read(invalid));
const counts=[0,0,0,0];
for(let i=0;i<10000;i++)for(const line of cast()) counts[line-6]++;
console.log('4096 pairs verified. Counts 6/7/8/9',counts);
