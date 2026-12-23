import assert from 'node:assert/strict'
import {similarity} from '../server/semantic.mjs'

// Unrelated distractors must rank below a paraphrase, even across languages
// with no spelling overlap.
const examples = [
  ['月薪', 'earnings and wages', 'wedding and romance'],
  ['career', '工作职场就业职业规划', '爱情婚姻亲密伴侣'],
  ['我想谈恋爱', 'wedding and romance', 'job opportunity'],
  ['两个人准备一起生活', '爱情婚姻亲密伴侣', '工资收入财务财富金钱'],
  ['salary increase', 'earnings and wages', 'tennis sports athlete'],
  ['怎样确定工作方向', '职场就业职业规划', '金钱收入'],
]
for(const [query, match, unrelated] of examples){
  const score=similarity(query,match)
  assert(score>similarity(query,unrelated), query)
  assert(score>0 && score<=1)
  assert.equal(score,similarity(match,query))
}
assert(similarity('Ｓａｌａｒｙ？','salary')>0.9999)
assert(similarity('八字与星盘','八字与星盘')>0.9999)
for(const input of ['',null,' 2028? 🔮 ',false])assert.equal(similarity(input,'婚姻'),0)
console.log('Semantic matching passed')
