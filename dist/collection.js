'use strict'
// Extras keep their view state in memory. Only an explicit pin changes saved data.
const GXCollection=(()=>{
 const strings={
  '搜索记录':'Search readings','搜索称呼、地点或问题':'Search name, place or question',
  '按工具筛选':'Filter by tool','全部工具':'All tools','置顶记录':'Pin reading','取消置顶':'Unpin reading',
  '没有匹配的记录':'No matching readings','清空筛选':'Clear filters','置顶':'Pinned',
  '记录已在其他页面更新，请重新选择。':'Readings changed in another tab. Select the reading again.',
  '开始联合解盘':'Start a combined reading','已置顶':'Reading pinned','已取消置顶':'Reading unpinned',
  '记录数':'Readings','常用入口':'Quick access','月相日历':'Moon calendar',
  '返回页首':'Back to top','上个月':'Previous month','下个月':'Next month','今天':'Today',
  '日期按设备时区显示，月相图按当地正午计算。':'Dates use your device time zone. The phase icons are calculated at local noon.',
  '选中日期':'Selected date','今日此刻':'Now','当地正午':'Local noon','主要月相':'Major phases',
  '双击复位':'Double-tap to reset','双指或滚轮缩放':'Pinch or scroll to zoom',
  '在此浏览器保存后，可按地点、提问或称呼查找。':'Save a reading in this browser to find it later by place, question or name.'
 }
 GXLocale.addExact(strings)
 const clean=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\s·]+/g,'')
 let query='',kind=''
 const eligible=r=>r&&Object.hasOwn(titles,r.type)&&!['home','records','hex','signs','study','bagua'].includes(r.type)&&r.input&&typeof r.input==='object'
 const filter=(rows,term,tool)=>{
  const words=String(term).trim().split(/\s+/).map(clean)
  return rows.map((r,i)=>({r,i})).filter(({r})=>{
   if(!eligible(r)||tool&&r.type!==tool)return false
   if(!term.trim())return true
   const x=r.input
   if(x.city)GXPlaces.recordLabel(x.city)
   const text=clean([r.name,r.desc,title(r.type),GXLocale.translate(title(r.type)),x.tag,x.question,x.date,x.city,GXLocale.translate(x.city||''),x.year].join(' '))
   return words.every(w=>text.includes(w))
  }).sort((a,b)=>Number(!!b.r.pinned)-Number(!!a.r.pinned))
 }
 const pin=(yes)=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" stroke-width="1.35" fill="'+(yes?'currentColor':'none')+'"><path d="M12 2.2l2.96 6.3 6.84.92-4.98 4.78 1.26 6.82L12 17.7l-6.08 3.32 1.26-6.82L2.2 9.42l6.84-.92z"/></svg>'
 function listHtml(){
  const rows=filter(saved,query,kind)
  const count='<div class="rec-count"><span>记录数</span>　'+rows.length+' / '+saved.length+'</div>'
  return count+(rows.length?rows.map(({r,i})=>{
   const t=Number.isFinite(r.at)?stamp(r.at).date+'　'+stamp(r.at).time.slice(0,5):''
   return '<section class="record rec-row"><button type="button" class="rec-body" data-act="open:'+i+'"><small><span>'+esc(title(r.type))+'</span>　<time>'+t+'</time></small><h3>'+recordText(r.name,r)+'</h3><p class="meta">'+recordText(r.desc,r)+'</p></button><div class="rec-options">'+
    '<button type="button" data-act="pin:'+i+'" aria-label="'+(r.pinned?'取消置顶':'置顶记录')+'" aria-pressed="'+!!r.pinned+'" title="'+(r.pinned?'取消置顶':'置顶记录')+'">'+pin(r.pinned)+'</button>'+
    '<button type="button" data-act="del:'+i+'" aria-label="删除" title="删除">'+icon('bin')+'</button></div></section>'
  }).join(''):'<div class="center rec-none"><p>没有匹配的记录</p>'+btn('recReset','清空筛选','','link')+'</div>')
 }
 function paint(){
  const list=$('#recList')
  if(list)list.innerHTML=listHtml()
 }
 function render(reset=false){
  if(reset){query='';kind=''}
  saved=loadRecords().filter(eligible)
  const types=Array.from(new Set(saved.map(r=>r.type)))
  if(!types.includes(kind))kind=''
  const header=topbar('我的记录','仅保存在当前浏览器。清除网站数据或更换设备后无法恢复。',saved.length?go('ai','开始联合解盘','spark','btn sm'):'')
  const options=types.map(t=>'<option value="'+esc(t)+'" '+(t===kind?'selected':'')+'>'+esc(title(t))+'</option>').join('')
  app.innerHTML='<div class="wrap page collection">'+header+(saved.length?
   '<div class="rec-tools"><input type="search" id="recFind" aria-label="搜索记录" autocomplete="off" maxlength="100" placeholder="搜索称呼、地点或问题" value="'+esc(query)+'"><select id="recFilter" aria-label="按工具筛选"><option value="">全部工具</option>'+options+'</select></div><div id="recList">'+listHtml()+'</div>':
   '<div class="rec-cover center">'+GXOnyxMarks.icon('brand')+'<h2>还没有记录</h2><p class="dim">在此浏览器保存后，可按地点、提问或称呼查找。</p><div class="actions">'+go('ai','开始联合解盘','spark','btn primary')+go('home','探索工具','','btn')+'</div></div>')+'</div>'
  if(saved.length){
   $('#recFind').oninput=e=>{query=e.target.value;paint()}
   $('#recFilter').onchange=e=>{kind=e.target.value;paint()}
  }
 }
 function update(index,remove){
  const target=saved[index],all=loadRecords()
  const i=all.findIndex(r=>r&&target?.id&&r.id===target.id&&r.type===target.type)
  if(i<0||!!all[i].pinned!==!!target.pinned){modal.close();render();notify('记录已在其他页面更新，请重新选择。');return}
  if(remove)all.splice(i,1)
  else all[i]={...all[i],pinned:!target.pinned}
  if(!commit(all))return
  if(remove){modal.close();render();return}
  saved[index]=all[i];paint()
  $('[data-act="pin:'+index+'"]')?.focus({preventScroll:true})
  notify(target.pinned?'已取消置顶':'已置顶')
 }
 return {render,update,filter}
})()

// The large moon and the grid use the same ephemeris. Pick noon in the
// browser's own time zone each day, even during daylight saving changes.
const GXMonth=(()=>{
 let selected
 const noon=(y,m,d)=>new Date(y,m,d,12)
 const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
 function disk(phase){
  const wax=phase<180,lit=phase>90&&phase<270
  const rx=Math.max(.001,Math.abs(Math.cos(phase*Math.PI/180))*10)
  return '<svg viewBox="-11 -11 22 22" width="20" height="20" aria-hidden="true"><circle r="10" fill="#332e28" stroke="#89704f" stroke-width=".6"/><path d="M0 -10A10 10 0 0 '+Number(wax)+' 0 10A'+rx+' 10 0 0 '+Number(wax===lit)+' 0 -10" fill="#efcf98"/></svg>'
 }
 function grid(dt){
  const y=dt.getFullYear(),m=dt.getMonth()
  const first=noon(y,m,1),count=noon(y,m+1,0).getDate()
  const today=iso(new Date()),chosen=iso(dt)
  const weekdays=(GXLocale.english?'Mo Tu We Th Fr Sa Su':'一 二 三 四 五 六 日').split(' ')
  let html='<div class="luna-grid">'+weekdays.map(day=>'<small translate="no">'+day+'</small>').join('')+'<i></i>'.repeat((first.getDay()+6)%7)
  for(let i=1;i<=count;i++){
   const date=noon(y,m,i),key=iso(date)
   if(date.getDate()!==i){html+='<i></i>';continue}
   const phase=Astronomy.MoonPhase(date)
   html+='<button type="button" data-act="lunaDay:'+i+'" aria-label="'+key+'" aria-pressed="'+(key===chosen)+'"'+(key===today?' aria-current="date"':'')+'>'+disk(phase)+'<span>'+i+'</span></button>'
  }
  return html+'</div>'
 }
 function phases(dt){
  const names=['新月','上弦月','满月','下弦月']
  const y=dt.getFullYear(),m=dt.getMonth(),start=new Date(y,m,1),end=new Date(y,m+1,1)
  const out=[]
  for(let i=0;i<4;i++){
   let from=start
   for(let j=0;j<2;j++){
    const found=Astronomy.SearchMoonPhase(90*i,from,33)?.date
    if(!found||found>=end||found<start)break
    const local=stamp(+found)
    out.push({t:+found,html:'<button type="button" data-act="lunaDay:'+found.getDate()+'"><span>'+names[i]+'</span><time>'+local.date.slice(5)+'　'+local.time.slice(0,5)+'</time></button>'})
    from=new Date(+found+86400000)
   }
  }
  return out.sort((a,b)=>a.t-b.t).map(r=>r.html).join('')
 }
 function detail(){
  const s=stamp(+selected)
  return '<div class="luna-detail"><div>'+skyData(+selected)+'</div><div class="luna-when"><time>'+s.date+'</time><span>当地正午</span><small>'+esc(zoneLocal)+'</small></div></div>'
 }
 function open(step=0){
  if(!step)selected=new Date()
  const y=selected.getFullYear(),m=selected.getMonth()+step
  selected=noon(y,m,Math.min(selected.getDate(),noon(y,m+1,0).getDate()))
  const key=iso(selected).slice(0,7)
  showModal('月相日历','<div class="luna"><div class="luna-head">'+
   '<button type="button" data-act="lunaMonth:-1" aria-label="上个月">‹</button><strong>'+key+'</strong><button type="button" data-act="lunaMonth:1" aria-label="下个月">›</button>'+btn('lunaMonth:0','今天','','link')+'</div>'+
   grid(selected)+'<div aria-live="polite" id="lunaDetail">'+detail()+'</div>'+
   '<div class="luna-events">'+phases(selected)+'</div><p class="meta">日期按设备时区显示，月相图按当地正午计算。</p></div>')
  if(step)modal.querySelector('[data-act="lunaMonth:'+step+'"]')?.focus({preventScroll:true})
 }
 function pick(day){
  selected=noon(selected.getFullYear(),selected.getMonth(),day)
  for(const b of $$('.luna-grid button'))b.setAttribute('aria-pressed',b.dataset.act==='lunaDay:'+day?'true':'false')
  $('#lunaDetail').innerHTML=detail()
 }
 return {open,pick,phases,grid}
})()
