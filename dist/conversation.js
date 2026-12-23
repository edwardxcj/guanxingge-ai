'use strict'
// A single mounted conversation belongs to the current report. Opening a
// different report invalidates both pending replies and their DOM callbacks.
const GXConversation=(()=>{
 const examples=[
  '事业上，哪种工作方式更适合我？',
  '财运方面，怎样看待收入与支出？',
  '感情中，我容易忽略什么？',
  '这一年的流年重点是什么？'
 ]
 const more=['为什么？','怎么验证？','换个角度呢？']
 const modes={
  checking:['正在检查连接…','发送时会提交本次问题、盘面依据和最近 6 轮对话。'],
  retrieval:['盘面检索','本次问题、盘面依据和最近 6 轮对话仅发送至 Netlify。'],
  openai:['云端 AI','本次问题、盘面依据和最近 6 轮对话将经 Netlify 发送至 OpenAI。'],
  offline:['暂未连接','问答服务暂不可用，仍可查看本盘已保存的对话。']
 }
 const invalid='回答的盘面依据不完整，请重新提问。'
 const failure='暂时未能取得回答，请稍后重试。'
 const waiting='正在核对盘面依据…'
 const canceled='已停止，问题保留在输入框中。'
 const limit=400
 GXLocale.add({
  [more[0]]:'Why?',[more[1]]:'How can I verify?',[more[2]]:'Another angle?',
  [examples[0]]:'What work style suits me best?',
  [examples[1]]:'How should I think about income and spending?',
  [examples[2]]:'What might I overlook in a relationship?',
  [examples[3]]:'What stands out in this year’s reading?',
  [modes.checking[0]]:'Checking connection…',
  [modes.checking[1]]:'Sending includes your question, chart evidence and the last six exchanges.',
  [modes.retrieval[0]]:'Chart lookup',
  [modes.retrieval[1]]:'Your question, chart evidence and last six exchanges go only to Netlify.',
  [modes.openai[0]]:'Cloud AI',
  [modes.openai[1]]:'Your question, chart evidence and last six exchanges go to OpenAI through Netlify.',
  [modes.offline[0]]:'Not connected',
  [modes.offline[1]]:'Follow-ups are unavailable right now. You can still read saved exchanges.',
  [invalid]:'The supporting references are incomplete. Please try again.',
  [failure]:'No response was available. Please try again later.',
  [waiting]:'Checking chart evidence…',
  [canceled]:'Stopped. Your question is still in the text box.',
  '连续追问':'Follow-up questions','展开对话':'Expand conversation','收起对话':'Collapse conversation',
  '提问示例':'Sample questions','本盘对话':'Conversation for this reading',
  '就这份命盘提问':'Question about this reading',
  '就这份命盘提问…':'Ask about this reading…',
  '发送':'Send','停止':'Stop','清空对话':'Clear conversation','确认清空':'Clear now',
  '是否清空本盘对话？已保存的记录也会同步清空对话，解盘报告保留。':'Clear this conversation, including the saved copy? The report will be kept.',
  '已清空对话。':'Conversation cleared.',
  '保留最近 30 轮。保存报告后，对话会随报告保存在本机。':'The last 30 exchanges stay on this device when the report is saved.',
  '对话更新未能保存到本机。':'Changes could not be saved on this device.',
  '请勿填写敏感信息。':'Avoid sharing sensitive information.',
  '部分对话缺少对应的盘面依据，已隐藏。':'Some exchanges have missing chart references and were hidden.',
  '本轮依据':'Supporting evidence',
  '复制回答':'Copy answer','已复制回答':'Answer copied',
  '已选中回答，请手动复制。':'Answer selected. Copy it manually.',
  '浏览器无法复制，请手动选择回答。':'Select the answer and copy it manually.',
  '返回原解读':'Back to the reading','原文依据':'Original references',
  '已保留草稿，请先发送或清空后再选择。':'Your draft is intact. Send or clear it before choosing another prompt.',
  '已填入两条依据，编辑后点发送。':'Both references are in your draft. Edit it, then select Send.',
  '发送后会消耗站点 API 额度。':'Sending uses site API credits.'
 })
 const mark='<svg class="gx-chat-mark" viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" aria-hidden="true">'+
  '<path d="M25 7A13 13 0 0 0 5.8 23L4 30l7-2.1A13 13 0 0 0 29 14"/>'+
  '<path d="M16 8Q16.5 16 24 16Q16.5 17 16 24Q15.4 17 8 16Q15.5 16 16 8Z" fill="currentColor" stroke="none"/>'+
  '<path d="M28 3v7m-3.5-3.5h7"/><circle cx="22" cy="22" r=".9" fill="currentColor"/></svg>'
 const arrow='<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M2 10h15m-6-6 6 6-6 6"/></svg>'
 let active=null

 function panel(rec){
  if(location.protocol==='file:'||document.body?.dataset?.host==='static')return ''
  return '<section id="gxConversation" aria-label="本盘对话">'+
   '<div class="gx-chat-head">'+
    '<button type="button" class="gx-chat-toggle" aria-label="连续追问" aria-expanded="true" aria-controls="gxDiscussion">'+
     mark+'<span>连续追问</span><i aria-hidden="true"></i></button>'+
    '<small class="gx-mode" role="status">'+modes.checking[0]+'</small></div>'+
   '<div id="gxDiscussion">'+
    '<div class="gx-thread" role="log" aria-label="本盘对话" aria-relevant="additions" tabindex="0"></div>'+
    '<div class="gx-examples" role="group" aria-label="提问示例">'+examples.map((q,i)=>
     '<button type="button" data-example="'+i+'">'+q+'</button>').join('')+'</div></div>'+
   '<div class="gx-source" hidden><small>原文依据　<span translate="no"></span></small><button type="button">返回原解读</button></div>'+
   '<form class="gx-composer">'+
    '<textarea rows="1" id="gxQuestion" maxlength="'+limit+'" required aria-label="就这份命盘提问" aria-describedby="gxPrivacy" placeholder="就这份命盘提问…"></textarea>'+
    '<div class="gx-send-tools"><small class="gx-counter" hidden></small>'+
    '<button type="submit" class="gx-send" disabled><span>发送</span>'+arrow+'</button>'+
    '<button type="button" class="gx-stop" hidden><i aria-hidden="true"></i>停止</button></div></form>'+
   '<p class="gx-progress" role="status" aria-live="polite"></p>'+
   '<div class="gx-chat-foot"><small id="gxPrivacy"><span>'+modes.checking[1]+'</span> 请勿填写敏感信息。</small>'+
   '<button type="button" class="gx-clear" hidden>清空对话</button></div>'+
   '<small class="gx-retention" hidden>保留最近 30 轮。保存报告后，对话会随报告保存在本机。</small>'+
   '<div class="gx-confirm" hidden><small>是否清空本盘对话？已保存的记录也会同步清空对话，解盘报告保留。</small>'+
   '<button type="button" class="gx-cancel">取消</button><button type="button" class="gx-erase">确认清空</button></div></section>'
 }
 // Never accept a pasted or stale evidence identifier from another topic.
 function references(turn,mat){
  if(!turn||!Object.hasOwn(mat.topics,turn.topic)||typeof turn.answer!=='string'||!turn.answer.trim()||
   typeof turn.question!=='string'||!turn.question.trim()||typeof turn.model!=='string'||!turn.model.trim())return null
  const list=mat.topics[turn.topic]
  const east=list.find(e=>e.id===turn.east&&e.id[0]==='B')
  const west=list.find(e=>e.id===turn.west&&e.id[0]==='W')
  return east&&west?[east,west]:null
 }
 function exchange(turn,pair){
  const model=turn.model==='retrieval'?modes.retrieval[0]:'<span translate="no">'+esc(turn.model)+'</span>'
  return '<article class="gx-turn"><p class="gx-user" translate="no" dir="auto">'+esc(turn.question)+'</p>'+
    '<div class="gx-byline">'+mark+'<span>'+esc(jointTopics[turn.topic])+'</span> · '+model+
    '<button type="button" class="gx-copy">复制回答</button></div>'+
    '<p class="gx-answer" translate="no" dir="auto">'+esc(turn.answer)+'</p>'+
    '<details class="gx-proof"><summary>本轮依据　<span>'+esc(turn.east)+' 八字</span><span>'+esc(turn.west)+' 星盘</span></summary>'+
    '<div class="pair">'+pair.map(evidencePanel).join('')+'</div></details></article>'
 }
 function stop(){
  const previous=active
  active=null
  previous?.request?.abort()
 }
 function setMode(value){
  if(!active||!Object.hasOwn(modes,value)||active.mode===value)return
  active.mode=value
  active.updateMode()
 }
 function mount(rec,mat){
  stop()
  if(!document.createElement)return
  const root=document.querySelector('#gxConversation')
  if(!root)return
  const view=active={mode:'checking',request:null,updateMode,askLine}
  const get=selector=>root.querySelector(selector)
  const thread=get('.gx-thread'),input=get('#gxQuestion'),form=get('form'),progress=get('.gx-progress')
  const toggle=get('.gx-chat-toggle'),discussion=get('#gxDiscussion')
  const samples=get('.gx-examples'),clear=get('.gx-clear'),confirm=get('.gx-confirm')
  const submit=get('.gx-send'),cancel=get('.gx-stop'),counter=get('.gx-counter')
  const source=get('.gx-source')
  let origin=null,suggestion=''
  const previous=Array.isArray(rec.chat)?rec.chat.slice(-30):[]
  let chat=previous.filter(t=>references(t,mat))
  thread.innerHTML=chat.map(t=>exchange(t,references(t,mat))).join('')
  if(previous.length!==chat.length)message('部分对话缺少对应的盘面依据，已隐藏。',true)
  function updateMode(){
   const [label,notice]=modes[view.mode]
   root.dataset.mode=view.mode
   get('.gx-mode').textContent=label
   get('#gxPrivacy span').textContent=notice+(view.mode==='openai'?' 发送后会消耗站点 API 额度。':'')
   updateInput()
  }
  function updateInput(){
   const busy=!!view.request
   const size=input.value.length
   submit.disabled=busy||!input.value.trim()||size>limit||!['openai','retrieval'].includes(view.mode)
   counter.hidden=size<limit*.8||busy
   if(!counter.hidden)counter.textContent=size+' / '+limit
   input.style.height='auto'
   if(input.scrollHeight)input.style.height=Math.min(input.scrollHeight,144)+'px'
  }
  function update(){
   const busy=!!view.request
   root.classList.toggle('gx-pending',busy)
   input.readOnly=busy
   submit.hidden=busy
   cancel.hidden=!busy
   samples.hidden=busy
   const kind=chat.length?'more':'first'
   if(samples.dataset.kind!==kind){
    samples.dataset.kind=kind
    samples.innerHTML=(chat.length?more:examples).map((q,i)=>'<button type="button" data-example="'+i+'">'+q+'</button>').join('')
   }
   clear.hidden=!chat.length||busy||!confirm.hidden
   get('.gx-retention').hidden=!chat.length||!confirm.hidden
   thread.hidden=!chat.length
   updateInput()
  }
  function message(text,error=false){
   progress.classList.toggle('gx-error',error)
   progress.textContent=text
  }
  function expand(open){
   discussion.hidden=!open
   toggle.setAttribute('aria-expanded',String(open))
   toggle.title=open?'收起对话':'展开对话'
   if(open)thread.scrollTop=thread.scrollHeight
  }
  function persist(){
   rec.chat=chat
   try{
    if(gxPersistChat(rec)===false)message('对话更新未能保存到本机。',true)
   }catch{message('对话更新未能保存到本机。',true)}
  }
  // Opening a reference near the bottom of a long answer should reveal
  // its contents even when the conversation has its own scroll area.
  thread.addEventListener('toggle',event=>{
   const proof=event.target
   if(!proof.open||!proof.matches('.gx-proof')||active!==view||discussion.hidden)return
   const box=thread.getBoundingClientRect(),ref=proof.getBoundingClientRect()
   if(ref.bottom>box.bottom||ref.top<box.top){
    thread.scrollTop+=ref.top-box.top-4
   }
   const position=proof.getBoundingClientRect()
   if(position.top<0||position.bottom>window.innerHeight)proof.scrollIntoView({block:'nearest'})
  },true)
  // Copy only the chosen reply and its citation IDs. Never include the
  // user's question, the birth form or credentials in clipboard data.
  thread.onclick=async e=>{
   const button=e.target.closest('.gx-copy')
   if(!button||active!==view)return
   const article=button.closest('.gx-turn')
   const answer=article.querySelector('.gx-answer')
   const refs=[...article.querySelectorAll('.gx-proof summary span')].map(el=>el.textContent).join(' · ')
   try{
    await navigator.clipboard.writeText(answer.textContent+'\n\n'+refs)
    if(active!==view||!button.isConnected)return
    button.textContent='已复制回答'
    clearTimeout(button.restoreLabel)
    button.restoreLabel=setTimeout(()=>{if(button.isConnected)button.textContent='复制回答'},1900)
   }catch{
    if(active!==view||!button.isConnected)return
    try{
     const range=document.createRange(),selection=window.getSelection()
     range.selectNodeContents(answer)
     selection.removeAllRanges();selection.addRange(range)
     message('已选中回答，请手动复制。')
    }catch{message('浏览器无法复制，请手动选择回答。',true)}
   }
  }
  function propose(text,from=null,ids=''){
   if(active!==view)return
   expand(true)
   if(view.request){cancel.scrollIntoView({block:'center'});return}
   if(input.value.trim()&&input.value!==suggestion){
    message('已保留草稿，请先发送或清空后再选择。')
   }else{
    suggestion=input.value=text
    origin=from
    source.hidden=!origin
    source.querySelector('span').textContent=ids
    message(from?'已填入两条依据，编辑后点发送。':'')
    updateInput()
   }
   input.focus({preventScroll:true})
   input.scrollIntoView({block:'center'})
  }
  function askLine(button,topic){
   if(!button?.isConnected||!Object.hasOwn(mat.topics,topic)||!button.closest('#topic-'+topic))return
   const {east,west}=button.dataset
   if(!/^B[0-9]+$/.test(east)||!/^W[0-9]+$/.test(west))return
   if(![east,west].every(id=>mat.topics[topic].some(row=>row.id===id)))return
   const label=GXLocale.text(jointTopics[topic])
   const text=GXLocale.english?
    label+' — How do BaZi '+east+' and chart reference '+west+' fit together? What can I check in practice?':
    '关于'+label+'，八字 '+east+' 和星盘 '+west+' 的判断有哪些异同？我可以怎样验证？'
   propose(text,button,east+'  ·  '+west)
  }
  source.querySelector('button').onclick=()=>{
   if(!origin?.isConnected)return
   origin.focus({preventScroll:true})
   origin.closest('.opinion').scrollIntoView({block:'start'})
  }
  toggle.onclick=()=>expand(discussion.hidden)
  samples.onclick=e=>{
   const choice=e.target.closest('[data-example]')
   if(!choice||view.request)return
   propose(GXLocale.text((chat.length?more:examples)[Number(choice.dataset.example)]))
  }
  input.oninput=()=>{
   if(!view.request)message('')
   if(!input.value.trim()){suggestion='';source.hidden=true;origin=null}
   updateInput()
  }
  input.onkeydown=e=>{
   if(e.key!=='Enter'||e.shiftKey||e.isComposing||e.keyCode===229)return
   e.preventDefault()
   if(!submit.disabled)form.requestSubmit()
  }
  clear.onclick=()=>{
   confirm.hidden=false;update();get('.gx-cancel').focus()
  }
  get('.gx-cancel').onclick=()=>{confirm.hidden=true;update();clear.focus()}
  get('.gx-erase').onclick=()=>{
   if(view.request||active!==view)return
   chat=[]
   thread.replaceChildren()
   confirm.hidden=true
   message('已清空对话。')
   persist()
   update();input.focus()
  }
  cancel.onclick=()=>{
   const request=view.request
   if(!request)return
   view.request=null
   request.abort()
   message(canceled)
   update();input.focus()
  }
  form.onsubmit=async e=>{
   e.preventDefault()
   const question=input.value.trim()
   if(active!==view||view.request||submit.disabled||!question||question.length>limit)return
   const request=view.request=new AbortController()
   const history=chat.slice(-6).map(({question,answer,topic,east,west})=>({question,answer,topic,east,west}))
   const valid=()=>active===view&&view.request===request&&root.isConnected
   confirm.hidden=true
   expand(true)
   update()
   message(waiting)
   try{
    const result=await gxAsk({rec,mat,question,history,signal:request.signal})
    if(!valid())return
    const {answer,topic,east,west,model}=result||{}
    const turn={question,answer,topic,east,west,model}
    const pair=references(turn,mat)
    if(!pair)throw Error(invalid)
    // Only follow the answer if the composer is still in view. Someone
    // reading a report lower on the page should not lose their place.
    const box=form.getBoundingClientRect?.()
    const inView=box&&box.bottom>=0&&box.top<=window.innerHeight
    const html=exchange(turn,pair)
    chat=[...chat.slice(-29),turn]
    if(thread.children.length===30)thread.firstElementChild.remove()
    thread.insertAdjacentHTML('beforeend',html)
    thread.hidden=false
    thread.scrollTop=thread.lastElementChild.offsetTop
    input.value='';suggestion=''
    message('')
    persist()
    if(inView){
     const reply=thread.lastElementChild.querySelector('.gx-answer').getBoundingClientRect()
     if(reply.top<0||reply.top>window.innerHeight*.75)thread.scrollIntoView({block:'nearest'})
    }
   }catch(error){
    if(valid())message(error?.name==='AbortError'?canceled:error?.message||failure,error?.name!=='AbortError')
   }finally{
    if(valid()){
     view.request=null
     update()
    }
   }
  }
  expand(true)
  updateMode()
  update()
 }
 function askLine(button,topic){active?.askLine(button,topic)}
 return {panel,mount,setMode,stop,askLine}
})()
