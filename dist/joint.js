'use strict'
const jointTopics={career:'事业',money:'财运',love:'感情',year:'流年'}
const jointKeys=Object.keys(jointTopics)
const topicCaption={career:'职业定位与工作方式',money:'收入结构与资源分担',love:'亲密需求与相处习惯',year:'岁运变化与木土行运'}
const staticSite=location.protocol==='file:'||document.body.dataset.host==='static'
const jointEndpoint='/.netlify/functions/reading'
GXLocale.add({
 '追问这条':'Ask about this',
 '解读主题':'Reading topics'
})
let pendingJoint=null,removeReadingNav=null
function attachReadingNav(){
 removeReadingNav?.()
 if(!document.createElement||!window.requestAnimationFrame)return
 const bar=$('.joint .jump')
 if(!bar)return
 const topics=jointKeys.map(k=>$('#topic-'+k))
 const links=[...bar.querySelectorAll('[data-act^="jointJump:"]')]
 let frame=0,active=-1
 function sync(){
  frame=0
  if(!bar.isConnected||!links.length)return
  const line=bar.offsetHeight+Math.min(110,window.innerHeight*.2)
  let index=0
  for(let i=1;i<topics.length;i++)if(topics[i].getBoundingClientRect().top<=line)index=i
  if(index===active)return
  active=index
  for(const [i,link] of links.entries()){
   if(i===index)link.setAttribute('aria-current','location')
   else link.removeAttribute('aria-current')
  }
 }
 const queue=()=>{if(!frame)frame=window.requestAnimationFrame(sync)}
 const observer=window.ResizeObserver&&new ResizeObserver(queue)
 observer?.observe(bar.parentElement)
 window.addEventListener('scroll',queue,{passive:true})
 window.addEventListener('resize',queue)
 removeReadingNav=()=>{
  observer?.disconnect()
  window.removeEventListener('scroll',queue)
  window.removeEventListener('resize',queue)
  window.cancelAnimationFrame(frame)
  removeReadingNav=null
 }
 sync()
}
function cancelJoint(){removeReadingNav?.();GXConversation.stop();GXCloud.reset();pendingJoint?.abort();pendingJoint=null}
function yearFields(f){
 return '<label>分析流年 · 立春起<input name="year" required min="1901" max="2099" type="number" step="1" value="'+esc(f.year||new Date().getFullYear())+'"></label>'+
 '<label>大运排法<select name="gender"><option value="none">仅看流年</option><option value="male" '+(f.gender==='male'?'selected':'')+'>叠加大运 · 男命</option><option value="female" '+(f.gender==='female'?'selected':'')+'>叠加大运 · 女命</option></select></label>'
}
function jointMaterial(x){
 const {date,time}=x.solar?solarClock(x.ms,x.lon):x
 const b=East.bazi(date,time,x.ms,x.late),s=Astro.chart(x.ms,x.lat,x.lon)
 const e=eastEvidence(x,x.year,x.gender),w=westEvidence(x,x.year)
 const topics=Object.fromEntries(jointKeys.map(k=>[k,[...e[k],...w[k]]]))
 const local=Object.fromEntries(jointKeys.map(k=>[k,localReading(k,e[k],w[k])]))
 return {b,s,topics,local}
}
function startJoint(x,chat=[]){
 x={...x,year:Number(x.year)}
 if(x.year<Number(x.date.slice(0,4)))throw Error('分析年份不能早于出生年份。')
 const mat=jointMaterial(x)
 cancelJoint()
 const record={type:'ai',chat,id:crypto.randomUUID(),input:x,name:(x.tag?x.tag+' · ':'')+x.year+' 年联合解盘',desc:x.date+' '+x.time+'　'+x.city+' · '+fmtOff(stamp(x.ms,x.zone).offset)}
 current=record;lastForm=x;jointReport(record,mat)
}
function evidencePanel(row){
 return '<div class="basis"><b>'+esc(row.id)+(row.id[0]==='B'?'　八字':'　星盘')+'</b><p>'+esc(row.fact)+'</p><p class="meta">'+esc(row.rule)+'</p></div>'
}
function jointLine(v,entries,generated=false,topic,index=0){
 const output=generated?original:esc
 const e=entries.find(t=>t.id===v.east),w=entries.find(t=>t.id===v.west)
 if(!e||!w)return '<p>这条解读的引用不完整，已隐藏。</p>'
 const heading='gx-insight-'+topic+'-'+index
 const ask=staticSite||!topic?'':'<button type="button" class="gx-ask-line" aria-describedby="'+heading+'" aria-controls="gxQuestion" data-act="jointAsk:'+topic+'" data-east="'+esc(e.id)+'" data-west="'+esc(w.id)+'">'+icon('spark')+'<span>追问这条</span></button>'
 return '<article class="opinion"><h3 id="'+heading+'">'+output(v.title)+'</h3><p>'+output(v.body)+'</p>'+(v.example?.ask?'<div class="note"><b>合参示例</b>　'+esc(v.example.scene)+esc(v.example.options)+'<br><b>AI 分析追问</b>　'+original(v.example.ask)+'</div>':typeof v.example==='string'&&v.example?'<div class="note"><b>AI 情境分析</b>　'+esc(v.example)+'</div>':'')+'<div class="experiment"><b>实际核对</b>'+output(v.action)+(Array.isArray(v.checks)?v.checks.map(note=>'<p class="meta">'+esc(note)+'</p>').join(''):'')+'</div><div class="gx-line-end"><details class="citePair"><summary>核对依据　<span>'+esc(v.east)+' 八字</span><span>'+esc(v.west)+' 星盘</span></summary><div class="pair">'+evidencePanel(e)+evidencePanel(w)+'</div></details>'+ask+'</div></article>'
}
function jointReport(rec,mat=jointMaterial(rec.input),code=''){
 const x=rec.input,{b,s,topics,local}=mat,cloud=rec.cloud
 const semantic=cloud?.model==='retrieval'
 const label=semantic?'云端语义解盘':cloud?(cloud.device?'设备端 AI 合参 · '+esc(cloud.model)+(cloud.views?'　·　'+esc(cloud.count)+' 篇综述　'+(cloud.count<4?Object.values(cloud.views).filter(v=>v.excerpts?.length).length+' 组摘录　':'')+esc(cloud.n)+' 条追问':'　'+esc(cloud.n)+' / 8 条追问'):'云端 AI 解读 · '+esc(cloud.model)):'本机报告 · 规则匹配'
 const computed=x.solar?solarClock(x.ms,x.lon):x
 const main='<div class="jointSummary panel"><div><small>四柱　·　'+(x.solar?'真太阳时':'钟表时间')+'　'+esc(computed.time)+'</small><h2>'+b.pillars.map(t=>t.gz).join('　')+'</h2><p class="meta">日主 '+b.dayMaster+b.pillars[2].elements[0]+'　·　'+(x.late?'23 时':'0 时')+'换日　·　'+(x.gender==='none'?'未叠加大运':(x.gender==='male'?'男命':'女命')+'大运')+'</p></div>'+
 '<div><small>回归黄道　·　整宫制</small><h2>'+['太阳','月亮','上升'].map((n,i)=>'<span><small>'+n+'</small> '+Astro.sign(i===2?s.asc:s.planets[i].lon)+'</span>').join('')+'</h2><p class="meta">天顶 '+Astro.format(s.mc)+'　'+esc(x.zone)+'</p></div></div>'
 const content=jointKeys.map(k=>{
 const list=topics[k],lines=cloud?.sections[k]||local[k]
 return '<section class="panel topic" tabindex="-1" aria-labelledby="heading-'+k+'" id="topic-'+k+'"><div class="spread"><h2 id="heading-'+k+'">'+jointTopics[k]+(k==='year'?' · '+x.year:'')+'</h2><small>'+topicCaption[k]+'</small></div>'+
 (k==='year'?'<div class="note">'+esc(list[0].fact)+'<br>行运取东八区每月 15 日正午，筛选木星、土星与本命七曜及两轴的主要相位。抽样可能遗漏月内变化，日期不代表事件发生日。</div>':'')+
 deviceSummary(k,cloud,lines,list)+lines.map((row,index)=>jointLine(row,list,cloud&&!cloud.device&&!semantic,k,index)).join('')+
 '<details class="allBasis"><summary>全部'+jointTopics[k]+'依据与单项解读 · '+list.length+' 条</summary>'+list.map(row=>'<div class="individual">'+evidencePanel(row)+'<p>'+esc(row.reading)+'</p><p class="meta">'+esc(row.check)+'</p></div>').join('')+'</details></section>'
 }).join('')
 app.innerHTML=resultTop(rec.name)+'<div class="joint">'+main+
 '<div class="spread aiAction"><div><div class="gold">'+icon('spark')+'　'+label+'</div><p class="meta">'+(semantic?'语义模型选自站内资料，可逐条展开核对。':cloud?.device?'逐条解读和假设示例来自本机规则，AI 负责选择组合、归纳重点和提出追问。综述未通过检查时优先显示标注来源的原文摘录，未通过的追问会隐藏。':cloud?'引用编号已核对。请展开依据，检查 AI 对原文的理解是否准确。':staticSite?(location.protocol==='file:'?'离线版已生成八条解读，可导出带依据的 AI 提问。':'已生成八条解读。可导出带依据的 AI 提问，或在支持 WebGPU 的设备上生成实例。'):'')+'</p>'+(staticSite?'':'<p class="meta" id="gxCloudStatus" role="status"></p>')+'</div>'+
 '<div class="actions">'+(cloud?btn('jointLocal','查看本机报告','','btn sm'):(location.protocol==='file:'?'':btn('jointDevice','设备端 AI','spark',staticSite?'btn primary':'btn')))+GXCloud.actions(rec)+'</div></div>'+
 GXConversation.panel(rec)+
 '<div class="spread jointLinks"><div class="actions">'+btn('jointChart:astro','核对本命星盘','compass','link')+btn('jointChart:bazi','核对四柱八字','book','link')+'</div>'+'<div class="actions">'+btn('jointPrompt','导出 AI 提问','book','link')+btn('jointMethod','依据与局限','info','link')+'</div>'+'</div>'+
 '<nav class="jump" aria-label="解读主题">'+jointKeys.map(k=>btn('jointJump:'+k,jointTopics[k])).join('')+'</nav>'+content+
 '<p class="meta">以上为传统象征解读，不能证明现实因果或预测收益、感情走向与具体事件。判断时请以实际情况为准。</p></div></div>'
 attachReadingNav()
 GXConversation.mount(rec,mat)
 GXCloud.mount(rec,mat,code)
 window.scrollTo(0,0)
}
function jointMethod(){
 showModal('如何核对解读','<div class="essay"><h3>八字依据 · B</h3><p>以日干为参照，区分天干透出和地支藏干。月令、十神与日支提供不同角度。合、冲、同支分别列明，不直接判定吉凶。可对照'+ext('https://6tail.cn/calendar/lunar.shishen.html','十神表')+'及'+ext('https://6tail.cn/calendar/lunar.bazi.html','大运算法')+'。</p><h3>星盘依据 · W</h3><p>整宫制按传统七曜定宫主。天顶与第十宫分开看，行运只在选定时刻抽样。详见 Astrodienst 的'+ext('https://www.astro.com/astrowiki/en/House_Ruler','宫主星')+'与'+ext('https://www.astro.com/astrowiki/en/Transit','行运')+'说明。</p><h3>交叉解读</h3><p>本机按主题与关键词配对。设备端 AI 从最多六个候选方案中选择两条互补解读，综述下方的编号对应这两条原文。若选择结果无效，则使用本机排名首项。文本会检查主题词和预测性用语，不能确认因果关系。云端模型只接收同一批依据，每条须引用本主题各一条 B 和 W。程序核验编号、主题与结构，无法保证文字推断完全正确。两套象征体系出现类似说法也不能证明未来事件。</p><h3>时间敏感性</h3><p>上升、宫主和时柱可能随出生时刻改变。如果时间不确定，可修改时间再排一次，对比哪些依据发生变化。</p></div>')
}
function jointAction(a,v,button){
 if(a==='jointSample'){
  const x={tag:'示例',date:'1990-12-25',time:'10:00',zone:'Asia/Shanghai',lat:39.9042,lon:116.4074,city:'北京',ms:Date.parse('1990-12-25T10:00:00+08:00'),year:new Date().getFullYear(),gender:'none',late:true,solar:false}
  startJoint(x);lastForm=null
 }
 if(a==='jointFrom'){lastForm=current.input;visit('ai')}
 if(a==='jointEvidence'&&/^(career|money|love|year)[01]$/.test(v)){
 const block=$('#topic-'+v.slice(0,-1))?.querySelectorAll('.citePair')[Number(v.slice(-1))];if(block){block.open=true;block.scrollIntoView({block:'center'})}
 }
 if(a==='jointAsk')GXConversation.askLine(button,v)
 if(a==='jointJump'&&jointKeys.includes(v)){
  const section=$('#topic-'+v)
  section?.focus({preventScroll:true})
  section?.scrollIntoView({block:'start'})
 }
 if(a==='jointPrompt')jointPrompt()
 if(a==='jointDevice')askDevice()
 if(a==='jointGenerate')runDevice()
 if(a==='jointCloud')GXCloud.prompt('openai')
 if(a==='jointSemantic')GXCloud.prompt('retrieval')
 if(a==='jointEnable')GXCloud.prompt('enable')
 if(a==='jointLookup')GXCloud.prompt('lookup')
 if(a==='jointMethod')jointMethod()
 if(a==='jointChart'){
 const x=current.input,rec={type:v,id:crypto.randomUUID(),input:x,name:(x.tag?x.tag+' · ':'')+title(v),desc:current.desc}
 visit(v,rec)
 }
 if(a==='jointLocal')startJoint(current.input,current.chat)
}
function askDevice(){
 showModal('设备端 AI 解读','<div class="essay"><p>使用千问 Qwen3 1.7B，对照四个主题的八字与星盘依据，选择互补的解读组合，撰写每个主题的合参综述，并根据示例提出追问。盘面数据和示例由本机规则提供。模型可能误读，建议逐条核对。</p><div class="note">需要支持 WebGPU 的浏览器和约 3 GB 可用显存。首次会从 Hugging Face 和 GitHub 下载约 1 至 2 GB 的模型资源并在浏览器缓存，建议使用电脑和无线网络。推理在设备上完成，不上传命盘。</div><p id="deviceState" class="meta" role="status"></p><div class="actions">'+btn('close','取消')+btn('jointGenerate','加载模型并解读','spark','btn primary')+'</div></div>')
 const status=$('#deviceState')
 if(!navigator.gpu||location.protocol==='file:'){
  status.textContent='当前页面无法运行 WebGPU。请用支持 WebGPU 的新版 Chrome 或 Edge 打开 HTTPS 站点。'
  $('[data-act="jointGenerate"]').hidden=true
  $('[data-act="jointGenerate"]').style.display='none'
 }
}
function makeDeviceGroups(mat){
 return jointKeys.map(key=>{
  const list=mat.topics[key]
  const plans=readingCandidates(key,list,list).slice(0,6)
  const ids=new Set(plans.flat().flatMap(l=>[l.east,l.west]))
  const notes=Object.fromEntries(list.filter(row=>ids.has(row.id)).map(row=>[row.id,row.reading]))
  return {name:jointTopics[key],notes,plans}
 })
}
function assembleDeviceReport(groups,data){
 const sections={},views={}
 let ranked=0,count=0
 jointKeys.forEach((key,i)=>{
  const v=data.views[i],plans=groups[i].plans
  const chosen=Number.isInteger(v.index)&&v.index>=0&&v.index<plans.length
  const selected=plans[chosen?v.index:0]
  const summary=typeof v.summary==='string'&&v.summary.length<=(/[\u3400-\u9fff]/.test(v.summary)?184:680)&&(chosen||v.index===-1)?v.summary:''
  if(chosen)ranked++
  if(summary)count++
  sections[key]=selected.map((l,j)=>({...l,example:chosen||v.index===-1?data.extra[i*2+j]:null}))
  const picked=!summary&&Number.isInteger(v.picked)&&v.picked>=0&&v.picked<4&&(chosen||v.index===-1)?v.picked:-1
  const excerpts=picked<0?[]:selected.map((line,j)=>{
   const column=j===0?[0,1,0,1][picked]:[1,0,2,2][picked]
   const id=column===0?line.east:column===1?line.west:''
   return {id:id||line.east+' + '+line.west,text:id?groups[i].notes[id]:line.action}
  })
  views[key]={selected:chosen,summary,excerpts}
 })
 return {sections,views,device:true,model:data.model,n:Object.values(sections).flat().filter(l=>l.example?.ask).length,count,ranked}
}
function deviceSummary(key,cloud,lines,list){
 const view=cloud?.device&&cloud.views?.[key]
 if(!view||!lines.every(l=>[l.east,l.west].every(id=>list.some(x=>x.id===id))))return ''
 const links=lines.map((l,i)=>btn('jointEvidence:'+key+i,esc(l.east)+' + '+esc(l.west)+'　'+esc(l.title),'','btn sm')).join('')
 return '<div class="aiReview"><div class="gold">'+icon('spark')+'　'+(view.summary?'AI 合参综述':view.excerpts?.length?'AI 选读 · 原文摘录':'解读重点')+
 '</div>'+(view.summary?'<p translate="no">'+esc(view.summary)+'</p>':(view.excerpts||[]).map(item=>'<p><b>'+esc(item.id)+'</b>　'+esc(item.text)+'</p>').join(''))+
 '<div class="meta">'+(view.selected?'AI 选取的两组依据':'本机匹配的两组依据')+'　·　点击核对</div><div class="actions">'+links+'</div></div>'
}

function deviceEnglish(groups){
 const tr=GXLocale.translate
 return groups.map(({name,notes,plans})=>({
  name:tr(name),
  notes:Object.fromEntries(Object.entries(notes).map(([id,value])=>[id,tr(value)])),
  plans:plans.map(plan=>plan.map(line=>({...line,title:tr(line.title),body:tr(line.body),action:tr(line.action)})))
 }))
}
function runDevice(){
 const status=$('#deviceState'),rec=current
 let worker
 try{worker=new Worker('inference-worker.js',{type:'module'})}catch{status.textContent='设备无法启动模型，请改用导出提问。';return}
 const trigger=$('[data-act="jointGenerate"]')
 trigger.style.display='none'
 const mat=jointMaterial(rec.input)
 const payload=makeDeviceGroups(mat)
 const stop=()=>{worker.terminate();if(pendingJoint?.abort===stop)pendingJoint=null;modal.removeEventListener('close',stop)}
 pendingJoint={abort:stop}
 modal.addEventListener('close',stop,{once:true})
 const fail=msg=>{stop();status.textContent=msg;trigger.style.display=''}
 worker.onerror=()=>fail('模型加载失败，请检查硬件加速、可用内存或网络。本机规则报告已保留。')
 worker.onmessage=({data})=>{
 if(current!==rec||!modal.open){stop();return}
 if(data.state==='progress'){status.textContent=data.text;return}
 if(data.state==='nogpu')return fail('未检测到可用的 WebGPU 设备，请检查浏览器的硬件加速。')
 if(data.state!=='done')return fail('设备端推理未完成。请确认能访问模型资源且有足够的显存。')
 if(!Array.isArray(data.views)||data.views.length!==4||!Array.isArray(data.extra)||data.extra.length!==8)return fail('分析格式不完整，已保留本机报告。')
 const cloud=assembleDeviceReport(payload,data)
 if(!cloud.n&&!cloud.count&&!cloud.ranked)return fail('模型输出没有通过关联和用语检查，已保留本机解读。')
 stop()
 const next={...rec,id:crypto.randomUUID(),name:rec.name+' · 设备端 AI',cloud}
 modal.close();current=next;jointReport(next,mat)
 }
 status.textContent='正在检查设备和模型缓存…'
 worker.postMessage(GXLocale.english?{language:'en',groups:payload,englishGroups:deviceEnglish(payload),cases:GXEnglishCases}:payload)
}

function jointPrompt(){
 const {topics}=jointMaterial(current.input)
 let text='请以简体中文解读下列八字与星盘数据。流年按 '+current.input.year+' 年立春至次年立春计算。分别写事业、财运、感情和流年四个部分，每部分至少两个不同角度。每个结论必须附同主题一条八字 B 编号和一条星盘 W 编号，用原始数值与规则讲清推理过程、差异、反例与可验证行动。资料不足须明说。禁止补造相位、度数、经历和时间点，禁止把抽样日当事件日，不承诺预测结果或提供投资指令。\n'
 text=GXLocale.text(text)
 for(const k of jointKeys)text+='\n【'+GXLocale.text(jointTopics[k])+'】\n'+topics[k].map(v=>v.id+'　'+[v.fact,v.rule,v.reading].map(GXLocale.text).join(' ')).join('\n')+'\n'
 showModal('导出 AI 提问','<p class="meta">内容仅包含盘面依据和问题，可复制到你选择的 AI 助手。干支与星位可能用于反推出生时段，请谨慎分享。</p><textarea id="packet" readonly aria-label="AI 提问" rows="9"></textarea><div class="actions">'+btn('close','取消')+'<button class="btn primary" id="copyPrompt">复制全部提问</button></div>')
 $('#packet').value=text
 $('#copyPrompt').onclick=async()=>{
  try{await navigator.clipboard.writeText(text);$('#copyPrompt').textContent='已复制'}
  catch{$('#packet').select();$('#copyPrompt').textContent='已选中，请手动复制'}
 }
}
init()
