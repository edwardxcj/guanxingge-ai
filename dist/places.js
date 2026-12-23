'use strict'
// Search and selection are local. An unambiguous path is saved with the original
// coordinates, so reopening a chart never looks up new coordinates for an old name.
const GXPlaces=(()=>{
 const T=(zh,en)=>GXLocale.english?en:zh
 GXLocale.addExact({
  '校准位置':'Coordinates','请填写经纬度':'Enter coordinates',
  '已手动校准':'Adjusted','恢复地点默认值':'Restore place defaults',
  '时区与所选地点不同，请核对。':'The time zone differs from the selected place. Please check it.',
  '经纬度为参考点，可改成实际地点的坐标。':'Replace these approximate coordinates with the exact location if known.',
  '真太阳时已跨日，请核对日期。':'Apparent solar time falls on a different date. Check the date.',
  '真太阳时':'Apparent solar time','较钟表时间':'vs. local clock',
  '按出生地当时的钟表时间填写，无需自行调整夏令时。':'Enter local clock time at birth. Do not adjust for daylight saving yourself.',
  '按起局地当时的钟表时间填写，无需自行调整夏令时。':'Enter local clock time at the location. Do not adjust for daylight saving yourself.',
  '搜区县':'Search', '大陆区县参考':'Mainland district and county data are based on',
  '（MIT）。坐标为行政区代表点，可按实际出生地手动调整。':'(MIT). Coordinates are representative points. You can enter the actual coordinates instead.'
 })
 const simple=Array.from(GXPlaceVariants[1])
 const variants=new Map(Array.from(GXPlaceVariants[0],(c,i)=>[c,simple[i]]))
 const norm=s=>Array.from(String(s).toLowerCase().normalize('NFKD').replace(/u\u0308/g,'v').replace(/[^\p{L}0-9]/gu,''),c=>variants.get(c)||c).join('')
 const bare=s=>s.length>2?s.replace(/自治州$|自治县$|自治旗$|地区$|[区县旗市盟]$/u,''):s
 const byId=new Map(),byKey=new Map(),child=new Map(),items=[]
 const international='world',custom='自定义'
 const labels={}
 function attach(parent,p){
  if(!child.has(parent))child.set(parent,[])
  child.get(parent).push(p)
 }
 function init(){
  if(items.length)return
  for(const [id,zh,en,short] of GXRegions){
   const region={id,zh,en,short,py:norm(en),region:id}
   byId.set(id,region);attach('',region)
  }
  for(const [id,parent,zh,en,lat,lon,py,initials] of GXPlacesData){
   const group=byId.get(parent),region=group.region,province=byId.get(region)
   const prefix=group===province?[]:[group]
   if(zh!==province.zh&&zh!==province.short)prefix.unshift(province)
   const zhPath=prefix.map(p=>p.zh),enPath=prefix.map(p=>p.en)
   const context=zhPath.join(' · '),contextEN=enPath.reverse().join(', ')
   const key=[...zhPath,zh].join(' · '),fullEN=[en,contextEN].filter(Boolean).join(', ')
   const zone=({'71':'Asia/Taipei','81':'Asia/Hong_Kong','82':'Asia/Macau'})[region]||'Asia/Shanghai'
   const short=bare(zh)
   const root=short.length<zh.length?py.replace(/(zizhizhou|zizhixian|zizhiqi|diqu|xian|qu|qi|shi|meng)$/,''):py
   const abbr=initials.slice(0,short.length)
   const p={id,parent,region,zh,en,short,py:root,context,contextEN,key,fullEN,lat,lon,zone,
    words:[zh,short,py,root,en,initials,abbr,id].map(norm),
    paths:[norm(key),norm(fullEN),...prefix.flatMap(a=>[norm(a.zh),norm(a.short),norm(a.en),norm(a.py)]),
     norm(prefix.map(a=>a.short).join('')+short),norm(prefix.map(a=>a.py).join('')+root),
     norm(group.short+zh),norm(group.short+short),norm(group.py+root),norm(province.short+zh),norm(province.short+short),norm(province.py+root)]}
   if(context)labels[context]=contextEN
   labels[key]=fullEN
   labels[zh]=en
   byId.set(id,p);byKey.set(key,p);items.push(p);attach(parent,p)
  }
  for(const [zh,zone,lat,lon] of Cities){
   if(['Asia/Shanghai','Asia/Taipei','Asia/Hong_Kong','Asia/Macau'].includes(zone))continue
   const en=GXLocale.translate(zh),id='w'+items.length
   const p={id,parent:international,zh,en,zone,lat,lon,key:zh,fullEN:en,context:zone,contextEN:zone,
    words:[norm(zh),norm(en)],paths:[]}
   byId.set(id,p);byKey.set(zh,p);items.push(p);attach(international,p)
  }
  GXLocale.addExact(labels)
 }
 function search(input){
  init()
  const s=norm(input)
  if(!s)return []
  const query=s.replace(/[省市县区](?=.)/gu,'')
  const shortQuery=query.replace(/[市县区]$/u,'')
  // Accept a locality and its region in either order, even across scripts.
  // Direct label matches still rank ahead of token matches.
  const tokens=(String(input).match(/[\p{Script=Han}]+|[\p{Script=Latin}\p{M}]+|[0-9]+/gu)||[]).map(norm).filter(Boolean)
  const results=[[],[],[],[],[],[],[]]
  for(const p of items){
   const w=p.words
   if(w.includes(s))results[0].push(p)
   else if(w.some(x=>x.startsWith(s)))results[1].push(p)
   else if(p.paths.includes(s))results[2].push(p)
   else if(w.some(x=>x.includes(s)))results[3].push(p)
   else if(p.paths.some(x=>x.includes(s)))results[4].push(p)
   else if(query&&query!==s&&shortQuery&&p.paths.some(x=>x.includes(shortQuery)))results[5].push(p)
   else if(tokens.length>1&&tokens.every(t=>w.some(x=>x.includes(t))||p.paths.some(x=>x.includes(t))))results[6].push(p)
  }
  // A short name can be shared by a prefecture and unrelated districts.
  results[0].sort((a,b)=>Number(b.zh===s)-Number(a.zh===s)||Number(child.has(b.id))-Number(child.has(a.id)))
  return results.flat()
 }
 function find(city){
  if(city?.includes(' · ')||city?.endsWith('市'))init()
  return byKey.get(city)
 }
 // Keep legacy city reference points distinct from new administrative centers.
 function reference(city){
  const c=Cities.find(row=>row[0]===city)
  return c?{key:c[0],zone:c[1],lat:c[2],lon:c[3]}:find(city)
 }
 function directory(city){
  init()
  const stored=byKey.get(city)
  const p=stored||items.find(a=>a.short===city&&a.zh===city+'市')||items.find(a=>a.short===city)
  return p?{place:p,region:child.has(p.id)?p.id:p.parent}:null
 }
 function recordLabel(city){
  find(city)
  return '<span>'+esc(city)+'</span>'
 }
 const magnifier='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10" cy="10" r="6.7"/><path d="m15 15 6 6"/></svg>'
 const current=city=>{
  const p=find(city)
  return magnifier+'<span class="place-name"><span>'+esc(p?.zh||city)+'</span>'+(p?.context&&p.parent!==international?'<small>'+esc(p.context)+'</small>':'')+'</span>'
 }
 function field(city,q){
  return '<div class="place-field"><label for="place-open" id="place-label">'+(q?'起局地点':'出生城市')+'<small>搜区县</small></label>'+
   '<input type="hidden" name="city" value="'+esc(city)+'"><button id="place-open" type="button" aria-haspopup="dialog" aria-labelledby="place-label place-open">'+current(city)+'</button></div>'
 }
 function apply(el,p){
  el.city.value=p?.key??custom
  if(p)el.zone.value=p.zone
  el.lat.value=p?.lat??''
  el.lon.value=p?.lon??''
 }
 function bind(form,q,sync){
  const open=$('#place-open')
  open.onclick=()=>picker(q,form.elements.city.value,p=>{
   apply(form.elements,p)
   open.innerHTML=current(form.elements.city.value)
   sync()
   if(!p){$('#place-adjust').open=true;form.elements.lat.focus()}
  })
 }
 function picker(q,selected,choose){
  init()
  const selectedEntry=directory(selected)
  const title=q?'起局地点':'出生城市'
  const placeholder=T('搜索城市、区县或拼音','Search by name or pinyin')
  const hint=T('行政区坐标仅供参考，可手动调整','You can adjust the coordinates after choosing.')
  showModal(title,'<div class="place-picker" translate="no">'+
   '<div class="place-query">'+magnifier+'<input autofocus id="place-query" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" type="search" enterkeyhint="search" aria-label="'+placeholder+'" placeholder="'+placeholder+'" maxlength="96"></div>'+
   '<div class="place-trail"></div><div class="place-list"></div>'+
   '<div class="place-bottom"><small>'+hint+'</small><button type="button" data-custom>'+T('自定义经纬度','Custom coordinates')+'</button></div></div>')
  const box=modal.querySelector('.place-picker'),input=box.querySelector('input')
  const trail=box.querySelector('.place-trail'),list=box.querySelector('.place-list')
  const label=p=>T(p.zh,p.en),name=p=>T(p.short,p.en)
  const jump=(id,s)=>'<button type="button" data-region="'+id+'">'+esc(s)+'</button>'
  const root=T('全部地区','All regions')
  const abroad=T('海外城市','International cities')
  const regionButton=p=>jump(p.id,name(p))
  const shortcut=selectedEntry?'<button type="button" class="place-current" data-region="'+selectedEntry.region+'"><span>'+T('当前地区','Current area')+'</span><span>'+esc(T(selectedEntry.place.key,selectedEntry.place.fullEN))+'</span><i aria-hidden="true">›</i></button>':''
  const item=(p,note='',drill=false)=>{
   const match=p.id===selectedEntry?.place.id
   return '<button type="button" class="place-row" '+(match?'aria-current="true" ':'')+(drill?'data-region':'data-choose')+'="'+p.id+'"><span>'+esc(label(p))+'</span>'+
    '<small>'+esc(note)+'</small>'+(drill?'<i aria-hidden="true">›</i>':match?'<i>✓</i>':'')+'</button>'
  }
  let group='',limit=50
  function browse(id){
   group=id;input.value='';list.scrollTop=0
   if(!id){
    trail.innerHTML='<span>'+T('按省份或地区查找','Browse by region')+'</span>'+jump(international,abroad)
    list.innerHTML=shortcut+'<div class="place-grid">'+child.get('').map(regionButton).join('')+'</div>'
    return
   }
   const here=byId.get(id),isPrefecture=!!here?.parent
   const up=isPrefecture?byId.get(here.parent):null
   trail.innerHTML=jump('',root)+'<b>›</b>'+(up?jump(up.id,name(up))+'<b>›</b>':'')+'<span>'+esc(here?label(here):abroad)+'</span>'
   const all=child.get(id)||[]
   const lead=isPrefecture?[here]:all.filter(p=>!p.context)
   list.innerHTML=lead.map(p=>item(p,T('选择中心坐标','Use central coordinates'))).join('')+
    all.filter(p=>p.context).map(p=>child.has(p.id)?item(p,T('查看区县','View districts'),true):item(p,id===international?p.zone:'')).join('')
  }
  function render(){
   if(!input.value.trim()){browse(group);return}
   const matches=search(input.value)
   trail.innerHTML=jump('',root)+'<span role="status">'+T('找到 '+matches.length+' 个地点',matches.length+' results')+'</span>'
   list.innerHTML=matches.length?matches.slice(0,limit).map(p=>item(p,T(p.context,p.contextEN))).join('')+
    (matches.length>limit?'<button type="button" class="place-more" data-more>'+T('显示更多','Show more')+'</button>':''):
    '<p class="place-empty">'+T('没有匹配的地点。可试试上级市县，或手动输入经纬度。','No matches. Try a nearby city or enter your coordinates.')+'</p>'
  }
  input.oninput=()=>{limit=50;list.scrollTop=0;render()}
  box.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   const d=b.dataset
   if(d.region!==undefined){
    browse(d.region)
    const next=list.querySelector('[aria-current]')||list.querySelector('button')
    next?.focus({preventScroll:true})
    next?.scrollIntoView({block:'nearest'})
    return
   }
   if(d.more!==undefined){
    const start=limit;limit+=50;render();list.querySelectorAll('button')[start]?.focus();return
   }
   if(d.choose||d.custom!==undefined){
    modal.close()
    choose(byId.get(d.choose))
   }
  }
  box.onkeydown=e=>{
   if(e.isComposing||e.keyCode===229)return
   if(e.key==='Enter'&&e.target===input&&input.value.trim()){
    e.preventDefault()
    const first=list.querySelector('[data-choose]')
    if(list.querySelectorAll('[data-choose]').length>1)first?.focus()
    else first?.click()
    return
   }
   if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return
   if(e.target!==input&&!list.contains(e.target))return
   const buttons=[input,...list.querySelectorAll('button')]
   const i=buttons.indexOf(e.target)
   e.preventDefault()
   buttons[i+(e.key==='ArrowDown'?1:-1)]?.focus()
  }
  browse('')
  input.focus({preventScroll:true})
 }
 return {field,bind,recordLabel,search,apply,reference,directory,children:id=>{init();return child.get(id)||[]}}
})()
