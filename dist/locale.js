'use strict'
// Localize the presentation layer only. The calculators, stored records, option
// values and even the live renderer retain their original identity and state.
const GXLocale=(()=>{
 const key='guanxing:language:v1',html=document.documentElement
 const preview=html?.dataset?.preview==='portfolio'
 let english=preview
 if(!preview)try{english=localStorage.getItem(key)==='en'}catch{}
 const terms=new Map(),exact=new Map(),rules=[],cache=new Map()
 const source=new WeakMap()
 const han=/[\u3400-\u9fff]/
 let byFirst
 function addExact(dict){for(const [k,v] of Object.entries(dict))exact.set(k,v);cache.clear()}
 function add(dict,patterns=[]){
  for(const [k,v] of Object.entries(dict)){
   if(!k)continue
   terms.set(k,v);exact.set(k,v)
  }
  rules.push(...patterns);byFirst=null;cache.clear()
 }
 function pairs(keys,values){add(Object.fromEntries(keys.map((k,i)=>[k,values[i]])))}
 function phrase(s){
  if(!byFirst){
   byFirst=new Map()
   for(const k of [...terms.keys()].sort((a,b)=>b.length-a.length)){
    if(!byFirst.has(k[0]))byFirst.set(k[0],[])
    byFirst.get(k[0]).push(k)
   }
  }
  let line=''
  for(let i=0;i<s.length;){
   const k=byFirst.get(s[i])?.find(k=>s.startsWith(k,i))
   if(k){
    const v=terms.get(k);i+=k.length
    if(/[a-zA-Z0-9°)]$/.test(line)&&/^[a-zA-Z0-9(]/.test(v))line+=' '
    line+=v
    if(/[a-z)]$/i.test(v)&&/[0-9a-z]/i.test(s[i]||''))line+=' '
   }else line+=s[i++]
  }
  return line
 }
 function translate(raw){
  if(!raw||!han.test(raw))return raw
  if(cache.has(raw))return cache.get(raw)
  let s=raw.trim()
  if(exact.has(s))s=exact.get(s)
  else{
   for(const [pattern,sub] of rules){
    s=s.replace(pattern,sub)
    if(!han.test(s))break
    if(exact.has(s)){s=exact.get(s);break}
   }
   if(han.test(s))s=phrase(s)
   s=s.replace(/　/g,' ').replace(/。/g,'. ').replace(/[、，]/g,', ').replace(/：/g,': ').replace(/；/g,'; ').replace(/？/g,'? ').replace(/！/g,'! ').replace(/（/g,' (').replace(/）/g,')').replace(/[「」]/g,'"').replace(/[ \t]+/g,' ').replace(/ +([,.:!?;)])/g,'$1').trim()
  }
  const result=raw.slice(0,raw.indexOf(raw.trim()))+s+raw.slice(raw.indexOf(raw.trim())+raw.trim().length)
  if(cache.size>5000)cache.clear()
  cache.set(raw,result)
  return result
 }
 const text=value=>english?translate(value):value
 const attrs=['aria-label','title','placeholder','alt','aria-description','content']
 function localize(node,attr=''){
  const value=attr?node.getAttribute(attr):node.nodeValue
  if(!value)return
  const prior=source.get(node)?.[attr]
  const base=prior&&prior.display===value?prior.original:value
  if(!han.test(base))return
  const display=english&&base==='六合'&&node.parentElement?.closest('.qgrid')?'Harmony':text(base)
  if(value===display)return
  if(!source.has(node))source.set(node,Object.create(null))
  source.get(node)[attr]={original:base,display}
  if(attr)node.setAttribute(attr,display)
  else node.nodeValue=display
 }
 function visit(node){
  if(node.nodeType===3){localize(node);return}
  if(node.nodeType!==1||node.matches('style,script,[translate=no]'))return
  for(const attr of attrs)if(node.hasAttribute(attr))localize(node,attr)
  if(node.matches('textarea,input'))return
  for(const n of node.childNodes)visit(n)
 }
 function switcher(){
  return '<button type="button" translate="no" class="locale" data-act="language" aria-label="'+hint()+'" title="'+hint()+'"><span lang="zh-CN">中</span><i></i><span lang="en">EN</span></button>'
 }
 function hint(){return english?'切换至中文 · Switch to Chinese':'Switch to English · 切换至英文'}
 function refresh(){
  if(!html)return
  html.lang=english?'en':'zh-CN'
  if(!document.body||!html.nodeType)return
  visit(html)
  for(const b of document.querySelectorAll('.locale')){
   b.title=hint();b.setAttribute('aria-label',hint())
  }
 }
 function toggle(){
  if(preview)return
  english=!english
  try{localStorage.setItem(key,english?'en':'zh-CN')}catch{}
  refresh()
 }
 function observe(){
  refresh()
  if(!html||typeof MutationObserver==='undefined')return
  new MutationObserver(changes=>{
   if(!english)return
   for(const change of changes){
    const t=change.target
    if((t.nodeType===1?t:t.parentElement)?.closest('[translate=no],script,style,textarea'))continue
    if(change.type==='attributes')localize(t,change.attributeName)
    else if(change.type==='characterData')localize(t)
    else for(const n of change.addedNodes)visit(n)
   }
  }).observe(html,{subtree:true,attributes:true,attributeFilter:attrs,characterData:true,childList:true})
 }
 return {add,addExact,pairs,translate,text,switcher,toggle,observe,refresh,get english(){return english}}
})()
