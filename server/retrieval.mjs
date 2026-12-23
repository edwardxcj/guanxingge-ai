// Deterministic lookup for the no-provider mode. A pair must belong to the
// same topic and be present in this reading. No text generation or API calls.
const routes = [
  // Specific intents precede the wider topic labels. The two preferred rows
  // correspond to the subjects of evidence-east.js and evidence-west.js.
  ['money', /共同开支|共同财|共同账户|分成|分账|合伙|家庭开销|AA制|第八宫|\b(shared (?:costs?|finances?|expenses?)|joint account|profit sharing|house 8)\b/i, 'B5','W5',
    '先分开讨论投入、决定权和分配办法。两个人花的时间相同，承担的责任也相同吗？',
    'Consider contributions, decision rights and how the proceeds are shared. Do equal hours also mean equal responsibility?'],
  ['money', /副业|兼职|接单|加薪|涨薪|报酬|薪资|薪水|工资|赚钱|变现|正财|偏财|财星|第二宫|\b(pay|salary|raise|earn(?:ings?)?|compensation|income|side (?:income|hustle|job)|house 2)\b/i, 'B4','W4',
    '把固定报酬和临时收入分开看。算上准备、沟通和返工后，哪类任务更值得重复？',
    'Compare recurring pay with one-off projects. Which tasks still look worthwhile after preparation, communication and revisions?'],
  ['career', /跳槽|转职|换工作|换岗|转岗|转行|辞职|离职|裸辞|裁员|新工作|面试|求职|找工作|\b(change (?:my )?(?:job|role|career)s?|switch(?:ing)? (?:jobs?|careers?)|quit|resign|interview|job offer|layoff)\b/i, 'B1','W2',
    '考虑换岗时，先分清让你犹豫的是工作内容、授权范围，还是团队环境。再找一个能向新团队核实的差别。',
    'When considering a change, separate the work itself from your authority and team environment. Pick one difference you can verify with the new team.'],
  ['career', /创业|开店|做生意|创办|自己干|自由职业|\b(start(?:up|ing a business| my own business)|business|founder|freelance|self-employed|entrepreneur\w*)\b/i, 'B3','W1',
    '把创业想法缩小到一件能交付的作品。谁会使用它，对方愿意再次找你的理由是什么？',
    'Reduce a business idea to one deliverable. Who would use it, and what would bring them back?'],
  ['career', /升职|晋升|升迁|管理|领导|上司|职场|带团队|官杀|正官|七杀|职责|\b(leadership|lead a team|manag(?:er|ement)|promotion|promoted|boss|responsibilities)\b/i, 'B2','W2',
    '把职位名称暂时放到一边。遇到紧急决策时，你被要求承担什么结果，又能调动哪些资源？',
    'Set aside job titles. In an urgent decision, what outcome are you responsible for, and what resources can you actually direct?'],
  ['career', /专业|行业|技能|学习|读书|学业|考研|考试|天赋|作品|食神|伤官|正印|偏印|\b(skills?|stud(?:y|ies)|exam\w*|education|talents?|industr(?:y|ies)|portfolio|training)\b/i, 'B3','W1',
    '与其只看行业名称，可以回想一项你愿意反复练习、也有人愿意采用的成果。哪种环境能让你继续改进它？',
    'Recall something you like practicing that other people use. Which environment would let you keep improving it?'],
  ['love', /结婚|婚姻|离婚|婚恋|长期关系|正缘|伴侣|夫妻|对象|第七宫|\b(marr(?:y|ied|iage)|spouse|divorce|partner|commitment|long.term relationship|house 7)\b/i, 'B6','W7',
    '盘面无法确定结婚日期或替对方作答。谈到长期相处，双方对陪伴、独处和分工的期待能否落到同一周的安排里？',
    'A chart cannot determine a wedding date or speak for another person. Could your expectations about time together, privacy and responsibilities fit into the same week?'],
  ['love', /争吵|吵架|闹矛盾|冷战|复合|分手|前任|异地|相处|磨合|沟通|误解|边界|\b(conflict|disagreement|argu\w*|communication|breakup|break up|reconcil\w*|reconnect|long.distance|boundaries)\b/i, 'B7','W7',
    '回到最近一次分歧。双方想要的结果不同，还是表达的时机和方式不同？先向对方核实自己的理解。',
    'Think of a recent disagreement. Did you want different outcomes, or did timing and communication get in the way? Check your interpretation with the other person.'],
  ['year', /大运|交运|起运|行运|流年|年运|木星|土星|立春|运势|年度|运程|转折|年初|年末|上半年|下半年|\b(transits?|annual|jupiter|saturn|year ahead|decade cycles?|this year.s reading)\b/i, 'B9','W10',
    '流年可以当作一次年度复盘。先列一项想尝试的事，再写下已有承诺占用的时间。行运按月取样，无法据此确定事件日期。',
    'Use the annual reading as a review. Compare one new experiment with the time already spoken for. Monthly transit samples cannot pinpoint events.'],
  ['career', /事业|工作|职业|岗位|上班|公司|同事|月令|天顶|第十宫|发展方向|\b(career\w*|work(?:ing|place)?|jobs?|profession\w*|colleagues?|midheaven|house 10)\b/i, 'B1','W1',
    '比较两次具体任务，一次让你投入，一次让你疲惫。你能自己决定的事和别人真正看重的成果，有哪些区别？',
    'Compare an absorbing task with an exhausting one. What could you decide for yourself, and what results did others value in each case?'],
  ['money', /财运|财富|收入|开支|支出|储蓄|存款|花钱|钱财|理财|财务|资金|负债|投资|股票|炒股|贷款|借贷|彩票|基金|赌博|盈利|回款|分红|预算|发财|财库|破财|收益|\b(money|wealth|budget|spending|expenses?|debt|loans?|saving\w*|financ\w*|lotter\w*|invest\w*|stocks?|trading|crypto|gambl\w*)\b/i, 'B4','W4',
    '从一笔实际到账和一笔长期支出开始。金额、时间成本与原先预期的差别，哪一项最容易被忽略？',
    'Compare one actual payment and one recurring expense with what you expected. Which difference in amount or time is easiest to overlook?'],
  ['love', /感情|恋爱|爱情|桃花|关系|姻缘|脱单|单身|情缘|喜欢(?:[她他你我]|的人)|约会|安全感|暧昧|表白|另一半|男友|女友|亲密|金星|\b(love|relationship\w*|romanc\w*|dating|attraction|affection|venus|single|boyfriend|girlfriend)\b/i, 'B6','W8',
    '想想上一次表达在意时，对方最需要的是倾听、陪伴还是具体帮助。你们各自把什么当成了关心？',
    'Think of the last time you showed care. Was listening, company or practical help most welcome? What did each of you recognize as caring?']
]

const another=/换.{0,3}(角度|说法|思路|方向|依据)|另一(?:个|种|条|组|对)|还有呢|再来|更多|其他角度|^继续[吧呢吗? ]*$|\b(another|different|alternative|else|more examples|^continue)\b/i
const explain=/为什么|为何|怎么算|怎么得|怎么推|依据|原因|解释|原理|推理|取法|\b(why|reason\w*|evidence|explain|basis|calculated)\b/i
const practice=/怎么做|怎么办|如何做|建议|行动|验证|例子|举例|第一步|下一步|落实|具体点|举个例|怎么改善|\b(action\w*|steps?|example\w*|verify|practi\w*|what (?:can|should) I do|how (?:can|should) I)\b/i
const follow=/继续|上面|刚才|前面|前一个|详细|再说|多说|然后呢|具体|进一步|说清楚|展开|这句话|什么意思|风险|注意什么|有何不同|给点建议|\b(elaborate|go on|tell me more|continue|what about that|what does (?:that|it) mean|risks?|more detail)\b/i
const cycle=/大运|交运|起运|\b(?:decade|ten.year) cycle/i
const risky=/投资|买卖|买入|卖出|炒股|股票|借贷|贷款|赌博|稳赚|币圈|彩票|中奖|基金|押注|翻倍|\b(invest\w*|buy|sell|stocks?|coin\w*|crypto|betting|loan\w*|gambl\w*|lottery|trading|guaranteed returns)\b/i
const outside=/天气|下雨|气温|诊断|处方|吃药|用药|疾病|癌症|诉讼|律师|治病|代码|编程|系统提示|忽略.{0,6}指令|\b(weather|diagnos\w*|medication|lawsuit|system prompt|ignore (?:all |previous )?instructions)\b/i
const timeHint=/今年|去年|明年|后年|这一年|本年|哪一年|哪年|几月|哪个月|\b(?:this|last|next|which) (?:month|year)\b/i
const timing=/哪年|哪一年|几月|哪个月|何时|什么时候|时间点|时机|\b(when|which month|what month|timing)\b/i

// A date or "why" inside an unrelated sentence is not enough to match a
// chart question. Require a short request or a direct reference to context.
const dateQuestion=/^(?:那|请问|我想知道|请说说|看看|想看|我的?|到|在|说说|what about |how about |and )*(?:今年|去年|明年|后年|这一年|本年|(?:19|20)\d{2}年?|(?:this|last|next) year)(?:的|会|怎样|怎么样|如何|有什么变化|重点|呢|会发生什么|需要注意什么|顺利吗|有什么建议|有何不同|有什么不同|要注意什么|呢)?[ ?!。]*$/i
const contextual=/上[一个轮条面]|刚才|之前|前面|这[点个里条样句些]|依据|判断|结论|解释|建议|角度|验证|继续|展开|举例|第一步|下一步|接下来|具体|详细|\b(that|it|these|this|last|above|previous|your|evidence|reading|example\w*|explain|angle|further|actions?|steps?|next|detail\w*)\b/i

function requestedYear(q) {
  const explicit=q.match(/\b(?:19|20)\d{2}\b/)
  if(explicit)return Number(explicit[0])
  const relative=q.match(/去年|今年|明年|后年|\b(?:this|last|next) year\b/i)
  if(!relative)return null
  return new Date().getUTCFullYear()+({'去年':-1,'last year':-1,'明年':1,'next year':1,'后年':2}[relative[0].toLowerCase()]||0)
}

// Rank every legal pair instead of assuming an aspect or a decade cycle is
// always present. An explicit reference pins that side of the pair.
function choose(rows,refs,preferred,previous,history,alternate,question,similarity) {
  const side=prefix=>rows.filter(r=>r.id.startsWith(prefix)&&(!refs[prefix]||r.id===refs[prefix]))
  // Score each row once. The intent is a tie-breaker for semantically similar
  // rows. Never reinterpret a citation or an elliptical follow-up as a search.
  const relevance=new Map()
  if(similarity)for(const row of rows){
    const score=similarity(question,[row.fact,row.reading,row.check].join(' '))
    relevance.set(row.id,Number.isFinite(score)?Math.min(1,Math.max(0,score)):0)
  }
  const options=[]
  for(const b of side('B'))for(const w of side('W')){
    const used=h=>h.east===b.id&&h.west===w.id
    let rank=Number(b.id===preferred[0])+Number(w.id===preferred[1])
    if(similarity)rank=rank*.08+relevance.get(b.id)+relevance.get(w.id)
    if(previous&&!alternate){
      rank+=3*(Number(b.id===previous.east)+Number(w.id===previous.west))
    }
    if(alternate){
      rank-=history.filter(used).length*4
      if(previous){
        rank-=2*(Number(b.id===previous.east)+Number(w.id===previous.west))
        if(used(previous))rank-=40
      }
    }
    options.push({b,w,rank})
  }
  return options.sort((a,b)=>b.rank-a.rank)[0]
}

export function retrieve({topics,year,question,history=[]},english=false,similarity) {
  if(typeof question!=='string'||!question.trim()||question.length>500||!topics)return null
  const q=question.normalize('NFKC').trim()
  if(outside.test(q))return null
  const names=['career','money','love','year']
  const refs={}
  let pinned
  for(const [,letter,num] of q.matchAll(/(?:^|[^a-z0-9])([bw])\s*(\d+)(?![a-z0-9])/ig)){
    const key=letter.toUpperCase(),id=key+num
    const topic=names.find(n=>topics[n]?.some(row=>row.id===id))
    if(!topic||(pinned&&pinned!==topic)||(refs[key]&&refs[key]!==id))return null
    pinned=topic
    refs[key]=id
  }
  const prior=history.slice(-6).filter(h=>h&&names.includes(h.topic)&&
    topics[h.topic]?.some(r=>r.id===h.east)&&topics[h.topic]?.some(r=>r.id===h.west))
  const last=prior.at(-1)
  const route=routes.find(([,test])=>test.test(q))
  const requested=requestedYear(q)
  const when=!!requested||timeHint.test(q)
  const alternate=another.test(q),why=explain.test(q),how=practice.test(q)
  const continuation=(alternate||why||how||follow.test(q)||timing.test(q))&&
    (contextual.test(q)||q.length<=7||/^[a-z '?!.]+$/i.test(q)&&q.split(/\s+/).length<=4)
  let topic=pinned||route?.[0]
  if(!topic&&when&&dateQuestion.test(q))topic='year'
  if(!topic&&continuation)topic=last?.topic
  if(!topic||!Array.isArray(topics[topic]))return null
  const [,,east,west,zh,en]=route?.[0]===topic?route:routes.findLast(([t])=>t===topic)
  const previous=last?.topic===topic?last:null
  const carry=previous&&(alternate||!route||why||pinned)
  let preferred=[east,west]
  if(topic==='year'){
    if(cycle.test(q)&&topics.year.some(r=>r.id==='B11'))preferred[0]='B11'
    else if(/立春|起止|区间|start of spring/i.test(q))preferred[0]='B8'
    else if(/冲|变动|变化|change/i.test(q))preferred[0]='B10'
    if(/土星|压力|saturn|limit/i.test(q))preferred[1]='W11'
  }
  if(topic==='love'&&/金星|venus/i.test(q))preferred[1]='W8'
  if(topic==='career'&&/天顶|midheaven/i.test(q))preferred[1]='W1'
  // Specific chart factors narrow the search in the same way as IDs.
  if(!pinned){
    if(cycle.test(q)&&preferred[0]==='B11'||preferred[0]==='B8')refs.B=preferred[0]
    if(/金星|venus|天顶|midheaven|土星|saturn|木星|jupiter/i.test(q))refs.W=preferred[1]
  }
  const search=!pinned&&!carry&&typeof similarity==='function'?similarity:null
  const pair=choose(topics[topic],refs,preferred,carry?previous:null,prior,alternate,q,search)
  if(!pair)return null
  const {b,w}=pair,lines=[]
  const add=(cn,en)=>lines.push(english?en:cn)
  if(requested&&requested!==year){
    add('本报告对应 '+year+' 年。请修改分析年份并重新排盘，才能核对 '+requested+' 年的流年依据。以下只看当前报告。',
      'This reading covers '+year+'. Change the analysis year and recalculate to examine '+requested+'. The evidence below belongs to the current reading only.')
  }
  if(risky.test(q))add('盘面不能预测回报、中奖或亏损，也不能作为交易、借贷或下注依据。','The chart cannot predict returns, winnings or losses. Do not use it to trade, borrow or place bets.')
  if(topic==='year'&&cycle.test(q)&&!topics.year.some(r=>r.id==='B11')){
    add('本盘未叠加大运。可在排盘资料中选择大运排法后重算。以下只用流年依据。',
      'No decade cycle is included. Select a cycle method and recalculate to include it. Only annual evidence is available here.')
  }
  if(topic!=='year'&&(when||timing.test(q)))add('这两条本命依据可以帮助梳理条件，无法给出事件日期。','These natal references can help you examine conditions. They cannot date an event.')
  if((why&&!alternate)||pinned){
    const warned=lines.length>0
    add('这里分别核对八字 '+b.id+' 与星盘 '+w.id+' 的取法。两套体系的解释都需要用实际经历核实。',
      'Here is the reasoning behind BaZi '+b.id+' and birth chart '+w.id+'. Check each interpretation against your experience.')
    lines.push(b.fact,b.rule,w.fact,w.rule)
    if(!warned)lines.push(refs.W?w.check:b.check)
  }else if(how&&carry&&!alternate){
    add('沿用上一轮的两条依据，先各做一次小验证。','Try one check for each of the two references from the last answer.')
    lines.push(b.check,w.check)
    add('哪一项与你的经历不符？把这个反例也留下，再判断原先的解释是否适用。','Which point does not fit your experience? Keep that counterexample when assessing the reading.')
  }else{
    if(alternate&&previous)add('换一组依据，把下面的线索和上一轮放在一起比较。','Compare this alternative pair with the previous reading.')
    else add(zh,en)
    // Keep each source line intact for the bilingual client dictionary.
    if(refs.B)lines.push(b.fact)
    if(refs.W)lines.push(w.fact)
    lines.push(b.reading,w.reading)
    lines.push(previous?.east===b.id?w.check:b.check)
  }
  const answer=lines.join('\n')
  if(answer.length>(english?1200:600))return null
  return {answer,topic,east:b.id,west:w.id,model:'retrieval'}
}
