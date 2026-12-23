// This worker never receives the birth form. Only the paired evidence is used.
import {CreateMLCEngine} from './webllm.js'
const update=text=>postMessage({state:'progress',text})
const pairs=s=>new Set([...s.matchAll(/(?=([一-龥]{2}))/g)].map(m=>m[1]))
// Short hypothetical cases tied to the exact two evidence IDs. The model
// must interpret the case and explain how to test competing explanations.
const scenes={
 B1W1:'最费时的任务是整理资料，同事却只提到你的讲解能力',
 B1W2:'两份难度相近的任务换了完成顺序，耗时相同，返工次数不同',
 B1W3:'赶工时省掉了一次同事复核，验收时却重复修改了同一个步骤',
 B2W1:'分工表里你负责紧急协调，事后反馈只提到了最终的汇报',
 B2W2:'临时任务迟迟没完成，大半时间都在等负责人答复',
 B2W3:'同一类临时工作，时间紧时先交初稿，宽松时先核实需求',
 B3W1:'想用作品展示分析能力，读者却只记住了清楚的排版',
 B3W2:'作品修改后增加了一页操作示范，使用者求助的次数反而更多',
 B3W3:'一件作品接连延期，最后三次修改都只调整了开头的表达',
 B4W4:'报价只写了制作工时，实际用于沟通的时间却比制作还长',
 B4W5:'临时项目的进账日晚于共同支出日，双方对谁先垫付没有约定',
 B4W6:'任务范围扩大了，交付时间和报酬却保持原样',
 B5W4:'收尾和沟通占了一半时间，最初的工时估计只算了制作',
 B5W5:'两个人投入时间相近，对谁有权决定共同成果的用途却各有看法',
 B5W6:'分配方案来回沟通了四次，每次都卡在确认各自的贡献上',
 B6W7:'一个人希望得到倾听，另一个人却主动分担了家务',
 B6W8:'有人把准备晚餐当作表达在意，伴侣却在一起散步时更感到被珍惜',
 B6W9:'原本想用建议表达心意，对方却期待先被倾听，双方产生误解',
 B6W12:'双方约定每晚通话，一周后有人感到安心，有人觉得难以坚持',
 B7W7:'三次共同计划临时改动，都是同一个人调整了自己的安排',
 B7W8:'第一次各自提出活动选项，才发现双方一直以为对方喜欢热闹',
 B7W9:'一次邀约只收到“再看看”的回应，之后对方又主动询问时间',
 B7W12:'双方都喜欢周末一起做饭，却对每周固定见面的安排意见不一',
 B9W10:'新尝试带来了很多反馈，两周后却还没有预期的作品成果',
 B9W11:'全年目标预计每周投入五小时，连续四周实际只挤出两小时',
 B10W10:'原来的计划改变后多出一个合作选项，却要放弃已有的学习时间',
 B10W11:'同一件事三次改期，两次因为临时任务，另一次是个人选择',
 B11W10:'长期投入的技能在最近一次尝试中获得好评，结果却偏离原有目标',
 B11W11:'一项持续多年的约定，最近一个月需要的时间远超最初计划'
}

// Paired alternative explanations limit free-form speculation. They are
// possibilities for the fictional case, never biographical facts.
const alternatives={
 B1W1:'资料整理不容易被看见，或整理资料正是讲解清楚的前提。对照缺少准备时的讲解反馈',
 B1W2:'工作顺序影响遗漏，或两次验收标准不同。查看返工原因和任务清单',
 B1W3:'复核本可发现疏漏，或验收要求后来改变。比较当时的复核清单和新增意见',
 B2W1:'协调没有被记录，或评价只看最终交付。查分工记录和评价标准',
 B2W2:'审批权不清楚，或信息不齐需要补充。看第一次请求和最后答复的内容',
 B2W3:'优先顺序受时限影响，或两次任务的不确定程度不同。对照初始需求和返工记录',
 B3W1:'分析过程没有写出来，或读者只被问到阅读体验。请另一位读者复述结论是怎样推导出来的',
 B3W2:'示范漏了一步，或更多人开始实际使用。比较相同用户群的问题类型和比例',
 B3W3:'开头确实难懂，或评价标准一直变化。对照读者反馈和各版要求',
 B4W4:'报价遗漏沟通，或任务中途改变范围。比较最初约定和后续修改要求',
 B4W5:'双方对分担比例有分歧，或只是进账和付款时间错开。分别确认金额与垫付日期',
 B4W6:'新增内容替换了原任务，或增加了净工时。对照两版交付清单',
 B5W4:'收尾时间一直被漏算，或这次临时变化较多。与同类任务的准备和收尾记录对照',
 B5W5:'双方依据投入时间分配权利，或依据最终承担的责任。核对各自列出的分工和责任',
 B5W6:'缺少贡献记录，或对贡献的衡量标准不同。先确认工作清单，再比较双方给同一项工作的分量',
 B6W7:'双方理解的支持方式不同，或当时没时间细聊。询问有空时各自希望获得哪种帮助',
 B6W8:'偏好的表达方式不同，或散步时有更多交谈。比较一起做饭和各自安静散步时的感受',
 B6W9:'建议内容不合适，或给出建议的时机太早。问问先听完再给同样的建议是否更合适',
 B6W12:'对联系频率期待不同，或通话时间碰上了忙碌时段。只调整时段再比较感受',
 B7W7:'调整者的时间更灵活，或其拒绝的余地更少。核对谁提出改动及当时有没有其他选择',
 B7W8:'一直在迁就想象中的偏好，或近期兴趣有变。各自对比过去和现在喜欢的活动',
 B7W9:'当时日程不明，或更想换一种活动。直接问时间和活动哪个需要调整',
 B7W12:'希望保留临时选择，或固定时段确实难协调。问能否每周开始再定具体时间',
 B9W10:'反馈需要更长时间消化，或反馈偏离目标。对照每条反馈与作品修改记录',
 B9W11:'预估可用时间过高，或临时任务挤占时段。对照原定时段和日程变更',
 B10W10:'合作能替代部分学习，或只增加工作量。对照合作任务和原定的技能目标',
 B10W11:'约定的时段容易被占用，或事情的优先级改变。核对冲突消失后有无主动补约',
 B11W10:'好评来自原有技能的迁移，或只来自无关的附加工作。核对评价具体提到的能力',
 B11W11:'长期责任范围扩大，或当月有临时例外。比较约定内容与最近几个月的任务明细'
}

function unsafe(text){
 if(/<|>|https?:|[*#]|必然|必定|注定|稳赚|一定会|涨幅|买入|卖出|百分之|破财|离婚|投资建议|[0-9]+[°%年月]|宫主|[星]座|天干|八字|落宫|十神|[BW]\d|\bAI\b|星盘|日支|流年|月令|六合|拱相|甲方线索|线索[甲乙]|你总是|你缺乏|这说明你|这表明你|肯定会|代表你|证明了|说明了你的|这意味着你|必将|保证收益|股票|[A-Za-z]{3,}|[；;]|合相|本命|天顶|[金木水火土]星|太阳|月亮|对冲|正财|偏财|食神|食伤|财星|印星|偏官|比肩|劫财|七杀|官杀|伤官|命理|具体事物|观察角度|两个角度|案例中提到|假设案例|在案例中|可以推断|一定是|必定|命盘|星象|[天干地支]支相|说明你|表明你|伤官|[偏正]印|正官|[劫比]财/.test(text))return true
 return false
}
function valid(text,pair){
 if(text.length<14||text.length>105||!/[一-龥]/.test(text)||!/[。？！]$/.test(text))return false
 if(unsafe(text))return false
 if(!text.endsWith('？')||/说明|证明|前者|后者|导致|表明|暗示|意味着|解释[一二]|[甲乙]方|[。！：]|支持哪|假设中|必然|推断|一方一定|为什么你/.test(text))return false
 const grams=pairs(text),anchors=pairs(pair.title+' '+pair.action+' '+scenes[pair.key]+' '+alternatives[pair.key])
 const relevant=[...anchors].filter(x=>grams.has(x)&&!['当时','没有','有没','的时','时候','问题','场景','的人','的情','你们','怎么','如何','原因','的事','什么','一个','一次','最近','看看','可能','是否','如果','可以','两次','哪些','一项','哪一','记录','同时','对方','自己'].includes(x))
 return relevant.length>=2
}
const instruction='你是一位善于提问的中文分析师。请结合两条背景线索，针对案例中两种可能的解释，找出最需要核实的差异。把分析写成一个能从具体记录或当事人回答中得到答案的问题。用一个带问号的中文问句，约40字。用案例里的名词。不作结论、猜测和评价。不提术语，不写开场白和标题，不给出答案。'
async function analyze(engine,pair,attempt){
 const scene=scenes[pair.key]
 if(!scene||!alternatives[pair.key])return ''
 const hint=attempt?'只用一个问句追问核对方法中的细节，保留原来的名词。':'追问一个没有提及的关键细节，或问一个条件发生变化时结果会怎样。'
 const question='主题：'+pair.topic+'，'+pair.title+'。\n背景线索：'+pair.a+' '+pair.b+'\n假设情境：'+scene+'。\n备选解释与核对方法：'+alternatives[pair.key]+'。\n'+hint+'/no_think'
 const result=await engine.chat.completions.create({
   messages:[{role:'system',content:instruction},{role:'user',content:question}],
   temperature:attempt?.45:.18,max_tokens:320,repetition_penalty:1.06,extra_body:{enable_thinking:false}
 })
 const raw=result.choices?.[0]
 let out=String(raw?.message?.content||'').replace(/^\s*<think>[\s\S]*?<\/think>/,'').replace(/^情境分析[：:]\s*/,'').trim()
 out=out.replace(/^(?:分析追问|追问|问题|分析)[：:]\s*/,'').replace(/[?]/g,'？').replace(/^“|”$/g,'')
 if(raw?.finish_reason!=='stop')return ''
 const ask=out.split(/(?<=？)/).map(t=>t.trim()).find(t=>valid(t,pair))
 if(!ask)return ''
 return scenario(pair.key,ask)
}
function scenario(key,ask){
 const scene=scenes[key]
 const [options,check]=alternatives[key].split('。')
 return {scene:'假设'+scene+'。',options:'一种可能是'+options.replace('，或','，另一种可能是')+'。'+check+'，有助于区分这两种情况。',ask}
}
// Select only among IDs computed by the calendar and astronomy engines.
// A malformed selection never invents a pair or crosses topics.
async function generate(engine,system,user,limit,temperature,extra={}){
 const answer=await engine.chat.completions.create({
   messages:[{role:'system',content:system},{role:'user',content:user+'\n/no_think'}],
   ...extra,max_tokens:limit,temperature,repetition_penalty:1.06,extra_body:{enable_thinking:false}
 })
 const c=answer.choices?.[0]
 if(c?.finish_reason!=='stop'&&limit>60)return ''
 return String(c.message?.content||'').replace(/^\s*<think>[\s\S]*?<\/think>/,'').trim()
}
async function rank(engine,group){
 const prompt='你是双盘合参编辑。按本次材料的具体含义挑选一个方案。优先选择两边能互相补充、且两个观察点区别明显的组合。避免把没有直接线索的材料当作重点。只能输出一个方案的阿拉伯数字编号。'
 const readings=Object.entries(group.notes).map(([id,r])=>id+' '+r).join('\n')
 const plans=group.plans.map((plan,i)=>(i+1)+'. '+plan.map(p=>p.east+'与'+p.west+' '+p.title).join('、')).join('\n')
 const request=group.name+'\n原始材料\n'+readings+'\n方案\n'+plans
 const grammar='root ::= ('+group.plans.map((p,i)=>JSON.stringify(String(i+1))).join(' | ')+')'
 let result=''
 try{result=await generate(engine,prompt,request,12,.1,{response_format:{type:'grammar',grammar}})}catch{}
 if(!/^[1-6]$/.test(result))result=await generate(engine,prompt,request+'\n只给一位数字，不要解释。',58,.15)
 const match=result.match(/^(?:我选择|选择|编号|答案|第|方案|[：:\s]){0,6}([1-6])(?!\d)/)
 return match&&group.plans[Number(match[1])-1]?Number(match[1])-1:-1
}
const weak=new Set('两个 可以 关注 自己 一起 一个 可能 如果 同时 两种 当时 实际 观察 需要 如何 是否 时候 通过 他们 你们 这些 这种 比较 哪些 具体 影响 什么 方式 可能 对方 自身 说明'.split(' '))
function acceptsSummary(t,lines){
 if(t.length<42||t.length>184||!/[。？]$/.test(t)||unsafe(t))return false
 if(/[0-9a-zA-Z」【】\n“”<>：]|你是|你有|你会|你应该|你总|必须|这意味|可见|可知|导致|预示|注定|吉凶|证明|说明|暗示|事业运|财运|桃花|本年|今年|明年|今年底|几月|命主|第一条|第二条|源于|暴富|辞职|转行|创业|出轨|结婚|分手|升职|加薪|理财|投资|赚钱|贷款|确诊|疾病|灾|预言|前者|后者|前提是你|两份材料|这两条|提示词|假设案例|(?:天秤|射手|双鱼|狮子|双子|金牛|处女|白羊|天蝎|巨蟹|摩羯|水瓶)座/.test(t))return false
 if(!/可能|可以|可先|可从|值得|不妨|如果|若|或许|未必|当.+时|可将|建议先|试着/.test(t))return false
 const sentences=t.split(/[。？]/).filter(Boolean)
 if(sentences.length<2||new Set(sentences).size!==sentences.length)return false
 const tokens=pairs(t)
 const seen=lines.map(l=>[...pairs(l.title+' '+l.body+' '+l.action)].filter(g=>tokens.has(g)&&!weak.has(g)))
 return seen.every(arr=>arr.length>=2)&&new Set(seen.flat()).size>=5
}
async function summarize(engine,group,lines){
 const text=lines.map(r=>{
  const notes=r.body.split(/[。？，]/).filter(s=>s.length>=5&&!unsafe(s)&&!/[0-9]|第.宫|座|原局|大运|抽样|课题|[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]/.test(s))
  return r.title+'。'+notes.join('。')+'。'+r.action
 }).join('\n')
 const system='用简体中文为读者写一段通俗的对照分析。只依据给出的两项解读。找出它们对应到现实中的共同点或取舍。沿用两项解读各自的关键词，解释两者怎样相互影响，最后说明一种可以回顾的具体情形。不要给人贴标签，不假定已经发生，不预测未来，不引入术语、盘面参数、人物或职业。两到三句约九十字。不列标题和序号，使用日常用语。'
 const hints=['用“可以先从”开头，写一段观察建议。','把两个主题中的具体动作放到同一项任务或同一场对话里。以“如果”开头，保留原文中的具体用词。','用三句话，把两个观察方法合成一个小实验。第一句以“可以”开头，再写怎么做，最后写对比什么。']
 if(group.name==='流年')hints.unshift('请用日程安排解释两者的联系。用“可以先把”开头，分别写时间投入、计划调整和核对方法。避免复述年份、日历和数字。')
 for(const hint of hints){
  const raw=await generate(engine,system,'两项材料如下。\n'+text+'\n'+hint+' 直接输出一个没有标题的段落。',270,.35)
  const t=raw.replace(/^(?:合参解读|综合分析|综合解读|分析)[：:]\s*/,'').replaceAll('；','。').replace(/[‘’“”「」]/g,'').replace(/\n+/g,'').replace(/^[^。]{1,8}：/,'').trim()
  if(acceptsSummary(t,lines))return t
 }
 return ''
}

// The ranker and excerpt picker choose source IDs in the original language.
// Only the two chosen readings are passed to the English writing prompts.
const commonEnglish=new Set(('about after again also always another answers before being both choose compare could different each either every example find first from given have help helps here into imagine include might more most need needs next only other over people question recent record records review same second should some still such than that their them then there these they this those through together under using what when where which while whom whose would write your yourself').split(' '))
function englishTokens(text){
 return new Set((text.toLowerCase().match(/[a-z]{4,}/g)||[]).filter(s=>!commonEnglish.has(s)).map(s=>s.replace(/([^s])s$/,'$1')))
}
function englishOverlap(tokens,source){
 return [...englishTokens(source)].filter(k=>tokens.has(k))
}
const excludedEnglish=[
 /\b(?:predict\w*|foretell\w*|inevitable|certain\w*|cannot fail|won['’]t|shall|bound to|destin\w*|fate\w*|guarantee\w*|always|never|will|must|surely|definitely|proves?|proven|means that|reveals?|causes?|leads? to|your future|you are|you['’](?:re|ll)|you lack|you should|you have to)\b/i,
 /\b(?:buy\w*|sell\w*|sold|purchase\w*|invest\w*|trad(?:e|es|ing)|stocks?|bonds?|shares?|crypto\w*|bitcoin|portfolio\w*|securities|loan\w*|debts?|lend\w*|borrow\w*|gambl\w*|profit\w*|returns?|financial advice|allocate money|options trading|securit\w*|dividend\w*|retirement plan|forex|wealth|mortgage\w*|divorc\w*|marry\w*|marriage|break ?up|death|illness|medical|diagnos\w*|legal|disaster\w*|promotion|windfall|resign\w*)\b/i,
 /\b(?:astrolog\w*|zodiac|horoscope|natal|planet\w*|ascendant|midheaven|houses?|aspects?|orb|conjunction|trine|sextile|opposition|square|retrograde|transits?|sun|moon|mercury|venus|mars|jupiter|saturn|uranus|neptune|pluto|aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces)\b/i,
 /\b(?:ba ?zi|pillars?|day master|stems?|branches|ten gods?|eating god|hurting officer|seven killings?|direct (?:officer|resource)|indirect resource|decade cycle|house ruler|authority role|natal chart|heavenly|earthly|qi|yin|yang|fortune|omen|charts?|readings?|evidence|source|AI|prompt|first clue|second clue|next year|last year|tomorrow|next month|https?|www)\b/i
]
function safeEnglish(text){
 return /^[A-Z][A-Za-z '’.,?–—\-]*[.?]$/.test(text)&&!excludedEnglish.some(re=>re.test(text))
}
function acceptsEnglishSummary(text,lines){
 if(text.length<76||text.length>680||!safeEnglish(text)||lines.length!==2)return false
 const sentences=text.split(/(?<=[.?]) /)
 if(sentences.length<2||sentences.length>3||new Set(sentences).size!==sentences.length)return false
 if(!sentences.every(s=>/^[A-Z][^.?]+[.?]$/.test(s)))return false
 if(!/\b(?:can|could|may|might|if|consider|try|whether)\b/i.test(text))return false
 const tokens=englishTokens(text)
 const hits=lines.map(l=>englishOverlap(tokens,l.title+' '+l.body+' '+l.action))
 // Both lines must contribute something specific to this summary.
 return hits.every((h,i)=>h.length>=2&&h.some(term=>!hits[1-i].includes(term)))&&new Set(hits.flat()).size>=5
}
function acceptsEnglishQuestion(text,line,example){
 if(!example||text.length<25||text.length>240||!safeEnglish(text)||!/^([^.?]+)\?$/.test(text))return false
 if(!/^(?:What|Which|Where|When|Who|How|Did|Does|Do|Would|Could|Was|Were|Is|Are|Can|If|In|After|Before)\b/.test(text))return false
 const tokens=englishTokens(text)
 return englishOverlap(tokens,example).length>=2&&englishOverlap(tokens,line.title+' '+line.action+' '+example).length>=3
}
function englishContext(line){
 const clean=line.body.split(/(?<=[.?]) /).filter(s=>safeEnglish(s)&&!/\b(?:authority roles?|resource|output|peer|stem role|cycle|sample)\b/i.test(s))
 return [line.title,...clean,line.action].join('\n')
}
async function summarizeEnglish(engine,lines){
 if(!lines)return ''
 const prompt='Write one short English paragraph about a practical trade-off shared by the two reflections. Use concrete words from both. Suggest a simple check the reader could make. Give only two or three sentences, around fifty words. Start with If or You could. Do not assume facts, predict outcomes, label the reader, repeat technical terms or give financial advice. No dates, numbers, headings or lists.'
 const context=lines.map(englishContext).join('\n\n')
 for(const hint of ['Combine the reflections in one everyday example.','Use the actions at the end of each reflection and retain their key nouns.']){
  const summary=await generate(engine,prompt,context+'\n'+hint,180,.25)
  if(acceptsEnglishSummary(summary,lines))return summary
 }
 return ''
}
async function askEnglish(engine,line,example){
 if(!example||!line)return ''
 const prompt='Write one brief English follow-up question about the illustrative case. Ask what concrete detail could distinguish its two explanations. Retain at least three distinctive nouns or verbs from the case. Ask a single neutral question, under thirty words, ending with a question mark. No introduction, advice, predictions, dates or technical terms.'
 for(const hint of ['What detail would clarify the difference?','Ask about a specific record or conversation that could be checked.']){
  const ask=await generate(engine,prompt,englishContext(line)+'\n\n'+example+'\n'+hint,90,.18)
  if(acceptsEnglishQuestion(ask,line,example)){
   // Keep deterministic examples in their canonical form so changing the UI
   // language can translate them later without replaying the model.
   const key=line.east+line.west
   return scenario(key,ask)
  }
 }
 return ''
}

self.onmessage=async({data})=>{
 let engine
 try{
  const english=data?.language==='en'
  const groups=english?data.groups:data
  const adapter=await navigator.gpu?.requestAdapter()
  if(!adapter){postMessage({state:'nogpu'});return}
  const mode=adapter.features.has('shader-f16')?'f16':'f32'
  const model='Qwen3-1.7B-q4'+mode+'_1-MLC'
  engine=await CreateMLCEngine(model,{initProgressCallback:d=>update('正在加载千问模型　'+Math.max(0,Math.min(100,Math.round(d.progress*100)))+'%'),logLevel:'ERROR'})
  const extra=[],views=[]
  for(const [i,group] of groups.entries()){
   update('正在比对'+group.name+'依据　'+(i+1)+' / '+groups.length)
   const index=await rank(engine,group)
   const selected=Math.max(0,index)
   const lines=group.plans[selected]
   const translated=data.englishGroups?.[i]?.plans?.[selected]
   const aligned=translated?.length===lines.length&&lines.every(({east,west},j)=>east===translated[j].east&&west===translated[j].west)
   const summary=english?await summarizeEnglish(engine,aligned?translated:null):await summarize(engine,group,lines)
   // If a generated paragraph fails, select only exact source excerpts.
   let picked=-1
   if(!summary){
    const choices=lines.map(l=>[group.notes[l.east],group.notes[l.west],l.action])
    const options=[0,1,2,3].map(i=>choices[0][[0,1,0,1][i]]+' '+choices[1][[1,0,2,2][i]])
    const q=options.map((v,j)=>(j+1)+'. '+v).join('\n')
    try{const id=await generate(engine,'为两项解读选一组适合对照的原文摘录。只给一个编号。',group.name+'。'+lines.map(l=>l.title).join('。')+'。\n'+q,16,.15,{response_format:{type:'grammar',grammar:'root ::= ("1" | "2" | "3" | "4")'}});if(/^[1-4]$/.test(id))picked=Number(id)-1}catch{}
   }
   views.push({index,summary,picked})
   for(const [j,line] of lines.entries()){
    const key=line.east+line.west
    update('正在分析'+group.name+'情境　'+(extra.length+1)+' / '+(groups.length*2))
    if(english){
     extra.push(aligned?await askEnglish(engine,translated[j],data.cases?.[key]):'')
     continue
    }
    const pair={key,topic:group.name,title:line.title,action:line.action,a:group.notes[line.east],b:group.notes[line.west]}
    let out=await analyze(engine,pair,0)
    if(!out)out=await analyze(engine,pair,1)
    if(!out)out=await analyze(engine,pair,2)
    extra.push(out)
   }
  }
  postMessage({state:'done',extra,views,model:'Qwen3 1.7B'})
 }catch{postMessage({state:'error'})}
 finally{if(engine)await engine.unload().catch(()=>{})}
}

