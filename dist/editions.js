'use strict'
// One preference for all tools. Changing it never re-runs an active reading.
const GXEditions=(()=>{
 const editions={
  onyx:['曜石金轮','黑金星仪','#060605'],
  paper:['天工','铜版星仪','#f9efdf'],
  lacquer:['漆夜','朱砂星仪','#090604']
 }
 GXLocale.addExact({
  '主题':'Theme','选择主题':'Choose a theme','天工':'Celestial Folio','漆夜':'Vermilion Night','曜石金轮':'Obsidian Orrery',
  '天工 · 铜版星仪':'Celestial Folio · Brass Armillary','漆夜 · 朱砂星仪':'Vermilion Night · Cinnabar Sphere',
  '铜版星仪':'Brass Armillary','朱砂星仪':'Cinnabar Sphere','旋转铜版星仪':'Rotate the armillary orbit','旋转朱砂星仪':'Rotate the cinnabar sphere'
 })
 const key='guanxing:edition:v2',root=document.documentElement,dialog=$('#editionDialog')
 const allowed=v=>typeof v==='string'&&Object.hasOwn(editions,v)
 const preview=root?.dataset?.preview==='portfolio'
 let id='onyx'
 function apply(value,persist){
  id=value
  if(root?.dataset)root.dataset.edition=id
  $('meta[name="theme-color"]')?.setAttribute?.('content',editions[id][2])
  if(persist)try{localStorage.setItem(key,id)}catch{}
 }
 if(!preview)try{
  const saved=localStorage.getItem(key)
  if(allowed(saved))id=saved
 }catch{}
 let link
 if(window.location?.href&&typeof URL!=='undefined'){
  const url=new URL(location.href)
  link=url.searchParams.get('edition')
  if(!preview&&allowed(link)){
   url.searchParams.delete('edition')
   try{history.replaceState(history.state,'',url.href)}catch{}
  }
 }
 if(preview)apply(link==='lacquer'?'lacquer':'onyx',false)
 else apply(allowed(link)?link:id,allowed(link))
 const symbol='<svg class="edGlyph" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true">'+
  '<circle cx="14" cy="14" r="10.6"/><path fill="currentColor" stroke="none" d="M14 3.4a10.6 10.6 0 0 0 0 21.2V3.4Z"/>'+
  '<path d="M18.8 5.2q.55 5.45 5.8 5.8-5.25.55-5.8 5.8-.55-5.25-5.8-5.8 5.25-.35 5.8-5.8Z" stroke="none" fill="currentColor"/></svg>'
 const button=()=>'<button class="editionSwitch" data-act="editions" type="button" aria-haspopup="dialog" aria-controls="editionDialog" aria-label="主题" title="选择主题">'+symbol+'<span>主题</span></button>'
 function open(){
  dialog.innerHTML='<div class="edCap"><h2 id="editionTitle">选择主题</h2><button type="button" aria-label="关闭" data-act="editionClose">'+vector(glyph.close)+'</button></div>'+
   '<div class="edChoices">'+Object.entries(editions).map(([v,[label]])=>
    '<button type="button" class="edOption" data-act="edition:'+v+'" aria-pressed="'+(v===id)+'"><i aria-hidden="true" class="edSample ed-'+v+'"></i><span>'+label+'</span>'+
    (v===id?vector('<path d="M4 12l5 5L20 6"/>'):'')+'</button>'
   ).join('')+'</div>'
  dialog.onclick=e=>{
   if(e.target!==dialog)return
   const b=dialog.getBoundingClientRect()
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
  }
  if(!dialog.open)dialog.showModal()
  dialog.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
 }
 function choose(value){
  if(preview||!allowed(value))return
  if(dialog.open)dialog.close()
  if(value===id)return
  if(page==='home')GXHome.stop()
  apply(value,true)
  if(page==='home'){
   header()
   home()
   $('.editionSwitch')?.focus({preventScroll:true})
  }
 }
 return {button,open,choose,get id(){return id},get instrument(){return editions[id][1]},get title(){return editions[id].slice(0,2).join(' · ')}}
})()
