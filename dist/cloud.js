'use strict'
// Keep both authorisation and in-flight operations tied to the current report.
// Only the five fields of each history entry are allowed over the wire.
function gxPersistChat(rec){
 const all=loadRecords(),i=all.findIndex(row=>row.id===rec.id&&row.type==='ai')
 if(i===-1)return true
 all[i]={...all[i],chat:rec.chat}
 return commit(all)
}
const GXCloud=(()=>{
 const retrieval='云端语义解盘',gpt='GPT 深入解读'
 const about='语义模型按盘面匹配站内解读，支持连续追问。GPT 暂未接通。'
 const active='可直接追问，也可用访问码开启 GPT 解读与对话。'
 const offline='暂时连不上云端，已生成的报告仍可查阅。'
 const confirm='提交所选年份与四组盘面依据至 Netlify。不会附加称呼、原始生日、时刻、城市或经纬度。干支和星位仍可能用于推算出生时间。'
 const explain='云端语义模型从站内资料中匹配每个主题的两组解读，并列出可核对的细节。此模式不会调用 GPT。'
 const access='访问码只用于当前报告，离开页面后需重新输入。'
 const notice='通过 Netlify 将盘面依据发送至 OpenAI，使用 GPT-4.1 mini 生成解读。后续提问还会发送问题和最近 6 轮对话，并消耗站点的 API 额度。'
 const err='云端连接中断或结果未通过校验。本机报告仍可查看。'
 const errors={
  400:'请检查问题内容，避免使用尖括号或特殊控制字符。',
  401:'访问码不正确，请核对后重新输入。',
  413:'本次对话内容过长，请缩短问题后再试。',
  422:'请围绕这份命盘的事业、财运、感情或流年提问，也可以指定一条依据。',
  429:'请求较多或 AI 额度不足，请稍后再试。',
  502:'模型服务异常或引用未通过校验，未展示不完整结论。',
  503:'当前云端模型暂不可用，请稍后再试。',
  504:'模型响应超时，本机解读已保留。'
 }
 GXLocale.add({
  '生成报告后，可以展开依据，或在「连续追问」里选一个问题开始对话。':'Expand the evidence in your report or choose a prompt under Follow-up questions to start a conversation.',
  '验证时只发送访问码，不提交命盘。':'Only your code is sent for verification. Your chart stays on this device.',
  '正在核验访问码…':'Checking access code…',
  '追问使用盘面检索，GPT 暂未接通。':'Follow-ups use chart lookup. GPT is not connected.',
  [retrieval]:'Semantic reading',[gpt]:'In-depth GPT reading',
  [about]:'A semantic model matches chart evidence to our library and supports follow-ups. GPT is not connected.',
  [active]:'Ask a follow-up directly or use your access code for GPT readings and replies.',
  [offline]:'Cloud service is unavailable. Your existing report is still readable.',
  [confirm]:'The selected year and four groups of chart evidence go to Netlify. No name, raw birth date, time, location or coordinates are attached. Chart positions could still reveal your birth time.',
  [explain]:'For each topic, a cloud model selects two pairs of interpretations from our library and adds checks. This mode does not call GPT.',
  [access]:'Access lasts only for this report. Enter the code again after leaving.',
  [notice]:'Chart evidence goes to OpenAI through Netlify for a GPT-4.1 mini reading. Follow-ups also include the question and the last six exchanges. Requests use the site’s API credits.',
  [errors[400]]:'Check your question for angle brackets or control characters.',
  [errors[413]]:'This conversation is too long. Try a shorter question.',
  [errors[422]]:'Ask about career, finances, relationships or annual themes in this chart. You can also name a reference.',
  [errors[503]]:'The cloud model is unavailable right now. Please try again later.',
  '语义模型选自站内资料，可逐条展开核对。':'A semantic model selected these readings from our library. Expand them to verify the evidence.',
  '正在比对四个主题的盘面依据…':'Matching chart evidence across all four topics…',
  '正在生成解读并核对引用…':'Preparing the reading and checking citations…',
  '开启 GPT 追问':'Enable GPT follow-ups','同意发送并解读':'Send and read','同意并开启':'Agree and enable',
  'GPT 追问已开启。':'GPT follow-ups are enabled.',
  '改用盘面检索':'Use chart lookup','请先完成或停止本轮追问。':'Finish or stop the current follow-up first.',
  '云端语义':'Semantic','语义合参':'Semantic reading'
 })
 let view=null
 function reset(){
  if(!view)return
  const old=view
  view=null
  old.code=''
  old.abort.abort()
 }
 function actions(rec){
  if(staticSite)return ''
  return '<span class="gx-cloud-actions" hidden></span>'
 }
 function buttons(){
  const root=$('.gx-cloud-actions')
  if(!root||!view)return
  const output=[]
  if(view.ready&&!view.code)output.push(btn('jointEnable','开启 GPT 追问','','btn sm'))
  if(view.code)output.push(btn('jointLookup','改用盘面检索','','btn sm'))
  if(view.retrieval&&!view.code&&view.rec.cloud?.model!=='retrieval')output.push(btn('jointSemantic',retrieval,'spark','btn primary'))
  if(view.ready&&(!view.code||view.rec.cloud?.model!=='gpt-4.1-mini'))output.push(btn('jointCloud',gpt,'spark','btn primary'))
  root.innerHTML=output.join('')
  root.hidden=!output.length
  GXConversation.setMode(view.code?'openai':view.retrieval?'retrieval':'offline')
  const status=$('#gxCloudStatus')
  if(status)status.textContent=view.code?'GPT 追问已开启。':view.ready?active:view.retrieval?(view.rec.cloud?.model==='retrieval'?'追问使用盘面检索，GPT 暂未接通。':about):offline
 }
 async function mount(rec,mat,code=''){
  reset()
  if(staticSite||!document.createElement)return
  const v=view={rec,mat,code,abort:new AbortController()}
  const timer=setTimeout(()=>v.abort.abort(),12000)
  try{
   const r=await fetch(jointEndpoint,{cache:'no-store',signal:v.abort.signal})
   if(!r.ok)throw Error()
   const info=await r.json()
   v.ready=!!(info.ready&&info.followup)
   v.retrieval=!!(info.retrieval&&info.followup)
  }catch{v.ready=v.retrieval=false}
  finally{clearTimeout(timer)}
  if(view!==v||current!==rec)return
  if(!v.ready)v.code=''
  buttons()
 }
 async function post(v,mode,code,extra,signal){
  if(v!==view||current!==v.rec)throw Error(offline)
  const english=GXLocale.english
  const headers={'Content-Type':'application/json','X-Reading-Mode':mode,'X-Reading-Language':english?'en':'zh'}
  if(mode!=='retrieval')headers['X-Reading-Code']=code
  const data=mode==='access'?{}:{year:v.rec.input.year,topics:v.mat.topics,...extra}
  const control=new AbortController()
  const stop=()=>control.abort()
  const timer=setTimeout(stop,56000)
  signal.addEventListener('abort',stop,{once:true})
  try{
   const response=await fetch(jointEndpoint,{method:'POST',cache:'no-store',headers,body:JSON.stringify(data),signal:control.signal})
   if(!response.ok){
    if(response.status===401&&view===v&&v.code){v.code='';buttons()}
    throw Error(errors[response.status]||err)
   }
   const reply=await response.json()
   if(view!==v||current!==v.rec||signal.aborted||!reply.model||(mode==='retrieval')!==(reply.model==='retrieval'))throw Error(err)
   if(english&&mode==='retrieval'&&reply.answer)reply.answer=reply.answer.split('\n').map(GXLocale.translate).join('\n')
   return reply
  }catch(e){
   if(control.signal.aborted&&!signal.aborted)throw Error(errors[504])
   if(Object.values(errors).includes(e.message))throw e
   throw Error(err)
  }finally{clearTimeout(timer);signal.removeEventListener('abort',stop)}
 }
 function ask({rec,question,history,signal}){
  const v=view
  if(!v||v.rec!==rec||(!v.code&&!v.retrieval))throw Error(offline)
  const recent=history.slice(-6).map(({question,answer,topic,east,west})=>({question,answer,topic,east,west}))
  return post(v,v.code?'openai':'retrieval',v.code,{question,history:recent},signal)
 }
 function prompt(mode){
  const v=view
  if(!v||v.rec!==current)return
  if($('#gxConversation.gx-pending'))return notify('请先完成或停止本轮追问。')
  if(mode==='lookup'){v.code='';buttons();return}
  const enable=mode==='enable',paid=mode!=='retrieval'
  if(paid?!v.ready:!v.retrieval)return
  showModal(enable?'开启 GPT 追问':paid?gpt:retrieval,
   '<div class="essay"><p>'+(paid?notice:explain)+'</p><div class="note">'+(enable?'验证时只发送访问码，不提交命盘。':confirm)+'</div>'+
   '<form id="gxConsent">'+(paid&&!v.code?'<label>站点访问码<input name="code" type="password" autocomplete="off" required maxlength="150" placeholder="由站点所有者保管"></label><small>'+access+'</small>':'')+
   '<div class="actions">'+btn('close','取消')+'<button class="btn primary" type="submit">'+(enable?'同意并开启':'同意发送并解读')+'</button></div></form>'+
   '<p id="gxPending" role="status" class="meta"></p></div>')
  const form=$('#gxConsent'),status=$('#gxPending'),input=form.elements.code
  form.onsubmit=async e=>{
   e.preventDefault()
   if(v!==view||form.hidden||current!==v.rec)return
   const code=paid?(input?.value.trim()||v.code):''
   if(paid&&!code)return
   if(input)input.value=''
   form.hidden=true
   status.textContent=enable?'正在核验访问码…':paid?'正在生成解读并核对引用…':'正在比对四个主题的盘面依据…'
   const controller=new AbortController(),stop=()=>controller.abort()
   modal.addEventListener('close',stop,{once:true})
   v.abort.signal.addEventListener('abort',stop,{once:true})
   try{
    const result=await post(v,enable?'access':mode,code,{},controller.signal)
    if(!modal.open||controller.signal.aborted||v!==view)return
    if(enable){
     if(result.authorized!==true)throw Error(err)
     v.code=code;buttons();modal.close();return
    }
    if(!jointKeys.every(k=>result.sections[k]?.length===2&&result.sections[k].every(r=>[r.east,r.west].every((id,i)=>v.mat.topics[k].some(t=>t.id===id&&id.startsWith(i?'W':'B'))))))throw Error(err)
    const next={...v.rec,id:crypto.randomUUID(),cloud:result,name:v.rec.name.replace(/ · (AI|语义合参)$/,'')+(paid?' · AI':' · 语义合参')}
    modal.close()
    current=next
    jointReport(next,v.mat,code)
   }catch(e){
    if(v===view&&!controller.signal.aborted){status.textContent=Object.values(errors).includes(e.message)?e.message:err;form.hidden=false}
   }finally{
    modal.removeEventListener('close',stop)
    v.abort.signal.removeEventListener('abort',stop)
   }
  }
 }
 return {reset,actions,mount,ask,prompt}
})()
function gxAsk(args){return GXCloud.ask(args)}
