'use strict';
// node tests/pair-candidates.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = vm.createContext({});
for (const name of ['lunar', 'east', 'cities', 'astronomy', 'time', 'astro',
                    'evidence-east', 'evidence-west', 'local-reading']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../dist/' + name + '.js'), 'utf8'), ctx);
}
const { readingCandidates, localReading, eastEvidence, westEvidence } = ctx;
assert.equal(typeof readingCandidates, 'function', '缺少 readingCandidates 接口');

// Independently enumerate two-element subsets on each side. Each subset
// admits two bijections. Reversing both output rows is not an alternative.
function subsets(ids) {
  return ids.flatMap((id, i) => ids.slice(i + 1).map(other => [id, other]));
}
function signature(e1, w1, e2, w2) {
  return [e1 + '+' + w1, e2 + '+' + w2].sort().join('/');
}
function expectedPairs(eastIds, westIds, requireYun) {
  const keys = new Set();
  for (const [a, b] of subsets(eastIds)) {
    if (requireYun && a !== 'B11' && b !== 'B11') continue;
    for (const [x, y] of subsets(westIds)) {
      if ([x, y].includes('W9') && [x, y].includes('W12')) continue;
      keys.add(signature(a, x, b, y));
      keys.add(signature(a, y, b, x));
    }
  }
  return keys;
}

let checked = 0;
function verify(topic, east, west, requireYun, label) {
  const note = label + '/' + topic;
  const eastIds = Array.from(east, r => r.id)
    .filter(id => id !== 'B8' && (id !== 'B11' || requireYun));
  const westIds = Array.from(west, r => r.id);
  const expected = expectedPairs(eastIds, westIds, requireYun);
  const before = JSON.stringify([east, west]);
  const alts = readingCandidates(topic, east, west);
  assert.ok(Array.isArray(alts) && alts.length >= 2, note + ' 缺少备选');
  assert.deepEqual(alts[0], localReading(topic, east, west), note + ' 首项与本机解读不同');
  const actual = new Set();
  for (const alt of alts) {
    assert.ok(Array.isArray(alt) && alt.length === 2, note);
    const [a, b] = alt;
    for (const row of alt) {
      assert.deepEqual(Object.keys(row).sort(), ['action', 'body', 'east', 'title', 'west'], note);
      for (const key of ['title', 'body', 'action']) {
        assert.ok(typeof row[key] === 'string' && row[key].trim(), note);
        assert.doesNotMatch(row[key], /undefined|NaN|\bnull\b/, note);
      }
      assert.ok(row.body.length >= 80 && row.body.length <= 160, note + ' ' + row.body);
      assert.ok(eastIds.includes(row.east) && westIds.includes(row.west), note);
    }
    assert.notEqual(a.east, b.east, note);
    assert.notEqual(a.west, b.west, note);
    assert.notDeepEqual([a.west, b.west].sort(), ['W12', 'W9'], note);
    if (requireYun) assert.ok([a.east, b.east].includes('B11'), note);
    const key = signature(a.east, a.west, b.east, b.west);
    assert.ok(!actual.has(key), note + ' 重复组合 ' + key);
    actual.add(key);
  }
  assert.deepEqual(actual, expected, note + ' 组合不全或包含无效配对');
  assert.equal(JSON.stringify([east, west]), before, note + ' 输入被改写');
  checked += actual.size;
}

const x = {
  date: '1990-12-25', time: '10:00', ms: Date.parse('1990-12-25T10:00:00+08:00'),
  lat: 39.90, lon: 116.4, solar: false, late: true
};
const unselected = eastEvidence(x, 2026, 'none');
const west = westEvidence(x, 2026);
assert.ok(!unselected.year.some(r => r.id === 'B11'));
assert.ok(['W9', 'W12'].every(id => west.love.some(r => r.id === id)));
for (const topic of ['career', 'money', 'love', 'year']) {
  verify(topic, unselected[topic], west[topic], false, '未选大运');
}
// Optional Western aspects can be absent.
verify('love', unselected.love, west.love.filter(r => ['W7','W8'].includes(r.id)), false, '仅有宫主与金星');

for (const [year, gender, pattern, required] of [
  [1991, 'female', /^此流年尚未起运/, false],
  // The first transition says 尚未起运 AND has an active cycle later that year.
  [1994, 'male', /交运，尚未起运，随后为己丑运（运干正财）/, true],
  [2024, 'male', /交运，辛卯运.*随后为壬辰运/, true],
  [2026, 'female', /交运，乙酉运.*随后为甲申运/, true],
  [2026, 'male', /^此流年处于壬辰运/, true]
]) {
  const e = eastEvidence(x, year, gender).year;
  assert.match(e.find(r => r.id === 'B11').fact, pattern);
  verify('year', e, westEvidence(x, year).year, required, year + ' ' + gender);
}
console.log('四个专题和大运边界测试通过，共校验 ' + checked + ' 组候选。');
