'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const app=$('#app'),modal=$('#modal')
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const toolList=[
 ['meihua','梅花易数'],
 ['yi','六爻'],
 ['astro','星盘'],
 ['dice','占星骰子'],
 ['tarot','塔罗牌'],
 ['qimen','奇门遁甲']
]
const titles=Object.fromEntries([...toolList,['bazi','八字命理'],['signs','十二星座'],['bagua','太极八卦'],['ai','联合解盘'],['study','玄学典藏'],['records','我的记录'],['home','首页'],['hex','六十四卦']])
const nav=toolList.map(([id])=>id)
const title=k=>titles[k]||''
let page='home',saved=[],current=null,lastForm=null,toastTimer
const btn=(act,label,ic='',css='btn')=>'<button class="'+css+'" type="button" data-act="'+act+'">'+(ic?icon(ic):'')+label+'</button>'
const go=(id,label,ic='',css='btn')=>btn('go:'+id,label||title(id),ic,css)
const ext=(url,name)=>'<a rel="noopener noreferrer" target="_blank" href="'+esc(url)+'">'+esc(name)+'</a>'
const secTitle=name=>'<h2 class="sectionTitle"><b class="line"></b>'+name+'<b class="line rev"></b></h2>'
function notify(msg){let box=$('#toast');box.textContent=msg;box.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.classList.remove('show'),2600)}
function showModal(title,html){
 modal.innerHTML='<div class="between"><h2>'+title+'</h2>'+btn('close','','close','dismiss')+'</div>'+html
 modal.querySelector('.dismiss').setAttribute('aria-label','关闭')
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function header(){
 if(document.documentElement)document.documentElement.dataset.page=page
 if(page==='home'){
  $('#siteHeader').innerHTML=GXHome.header()
  return
 }
 let chosen=page==='signs'?'astro':['bagua','hex'].includes(page)?'yi':page
 $('#siteHeader').innerHTML='<div class="wrap head">'+go('home',GXMarks.word(),'','brand')+'<nav class="nav" id="toolNav" aria-label="主要导航">'+nav.map(id=>go(id,title(id),'',chosen===id?'on':'')).join('')+'<div class="nav-extra">'+go('ai','联合解盘','spark')+go('bazi','八字排盘','compass')+btn('lunaMonth:0','月相日历','moon')+'</div></nav><div class="tools">'+GXMarks.records()+soundButton()+GXLocale.switcher()+GXEditions.button()+'<button class="menu" aria-controls="toolNav" aria-label="菜单" aria-expanded="false" data-act="menu">'+icon('menu')+'</button></div></div>'
}
function topbar(h,desc,more=''){
 return '<div class="pagehead spread"><div><div class="crumb">'+go('home','首页','','link')+'　/　'+title(page)+'</div><h1>'+GXMarks.plate(page)+'<span>'+h+'</span></h1><p class="dim">'+desc+'</p></div><div class="actions">'+more+'</div></div>'
}
function calendar(){
 const date=new Date(),l=Solar.fromDate(date).getLunar()
 return '<i class="stampOrn"></i>'+'<span>'+date.getFullYear()+'年'+(date.getMonth()+1)+'月'+date.getDate()+'日　星期'+'日一二三四五六'[date.getDay()]+'</span><i></i><span>农历'+l.getYearInGanZhi()+'年'+l.getMonthInChinese()+'月'+l.getDayInChinese()+'</span>'
}
let moonSerial=0
function moonPic(m){
 const key='phase'+(++moonSerial)
 const rx=40*Math.abs(Math.cos(m.phase*Math.PI/180)),isWax=m.phase<180
 return '<svg viewBox="-54 -54 108 108" xmlns="http://www.w3.org/2000/svg" aria-label="'+m.name+'"><defs><radialGradient id="moonlit" cx="35%" cy="30%" r="78%"><stop stop-color="#ffedc4"/><stop offset=".67" stop-color="#dec398"/><stop offset="1" stop-color="#a99070"/></radialGradient><filter id="stone"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="5" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter></defs><circle r="39.9" fill="#1e304a"/><path fill="url(#moonlit)" d="M0 -40A40 40 0 0 '+(+isWax)+' 0 40A'+rx+' 40 0 0 '+(+(isWax===(m.illum>.5)))+' 0 -40"/><clipPath id="lunar"><circle r="40"/></clipPath><g clip-path="url(#lunar)"><rect x="-40" y="-40" width="80" height="80" filter="url(#stone)" opacity=".45" style="mix-blend-mode:multiply"/></g><circle fill="none" stroke="#f3d298" stroke-width=".5" stroke-dasharray="1 3" r="49"/></svg>'.replace(/moonlit|stone|lunar/g,id=>key+id)
}
function skyData(ms){
 let m=moon(ms)
 return '<div class="moonData">'+moonPic(m)+'<div><h3 class="gold">'+m.name+'</h3><p class="meta">照明比例　'+(100*m.illum).toFixed(1)+'%</p><p>太阳　'+m.sun+'</p><p>月亮　'+m.moon+'</p></div></div>'
}
function skyModal(){
 const ms=Date.now(),s=stamp(ms)
 showModal('今日天象','<p class="meta">'+s.date+'　'+s.time+'　'+fmtOff(s.offset)+'</p>'+skyData(ms)+'<p class="meta">地心视黄经 · 回归黄道。月相按日月黄经差划分为八个区间，图示采用北半球常见朝向。</p><h3>接下来的主要月相</h3>'+list(4,i=>{
 let angle=((Math.floor(Astronomy.MoonPhase(new Date(ms))/90)+i+1)%4)*90
 let event=Astronomy.SearchMoonPhase(angle,new Date(ms),33)
 let t=stamp(event.date.getTime())
 return '<p class="spread teaser"><span>'+['新月','上弦月','满月','下弦月'][angle/90]+'</span><span>'+t.date+'　'+t.time.slice(0,5)+'</span></p>'
 })+'<p class="meta">按设备时区 '+esc(zoneLocal)+' 显示。</p>')
}
function instrument(i){
 if(i===6)return '<div class="relic pillars" aria-hidden="true"></div>'
 return '<div class="relic" aria-hidden="true" style="--gx:'+(i%3)*50+'%;--gy:'+(i>2?'100':'0')+'%"></div>'
}
const vector=(shape)=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" aria-hidden="true">'+shape+'</svg>'
const glyph={
 pause:'<path d="M8 5v14M16 5v14" stroke-width="2.5"/>',
 play:'<path d="M6 4l13 8-13 8z"/>',
 full:'<path d="M3 9V4h6M15 4h6v5M21 15v5h-6M9 20H3v-5"/>',
 close:'<path d="m5 5 14 14M19 5 5 19"/>',
 back:'<path d="M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
 sound:'<path d="M9 17V6l11-3v11M9 9l11-3"/><ellipse cx="5.7" cy="17.7" rx="3.4" ry="2.4" transform="rotate(-20 5.7 17.7)"/><ellipse cx="16.7" cy="14.7" rx="3.4" ry="2.4" transform="rotate(-20 16.7 14.7)"/>',
}
function soundButton(){
 const on=window.GXSound?.isPlaying()
 return '<button class="music" data-act="sound" aria-pressed="'+!!on+'" aria-label="'+(on?'关闭配乐':'播放配乐')+'" title="'+(on?'关闭配乐':'播放配乐')+'">'+GXMarks.sound()+'</button>'
}
document.addEventListener('gx-sound',()=>{const b=$('.music');if(b)b.outerHTML=soundButton()})
function home(){
 const teasers=['玄学','神学','易经'].map(cat=>Study.findIndex(s=>s.category===cat)).filter(i=>i>=0)
 app.innerHTML=GXHome.hero()+
 '<div class="wrap below"><section class="panel"><div class="titlebar"><h2>'+icon('moon')+'今日天象</h2>'+'<div class="actions">'+go('signs','十二星座','','link')+btn('lunaMonth:0','月相日历','','link')+'</div>'+'</div><div id="todaySky">'+skyData(Date.now())+'</div></section><section class="panel"><div class="titlebar"><h2>'+icon('book')+'玄学典藏</h2>'+'<div class="actions">'+go('bagua','太极八卦','','link')+go('study','浏览全部','','link')+'</div>'+'</div>'+teasers.map(i=>btn('article:'+i,'<small>'+Study[i].category+'</small>'+Study[i].title,'','teaser')).join('')+'</section></div>'
 GXHome.start()
}
const keyRecords='guanxing:local:v1'
function loadRecords(){
 try{let v=JSON.parse(localStorage.getItem(keyRecords));return Array.isArray(v)?v:[]}catch{return []}
}
function commit(newRecords){try{localStorage.setItem(keyRecords,JSON.stringify(newRecords));saved=newRecords;return true}catch{notify('浏览器未允许本地保存或存储已满。');return false}}
const original=s=>'<span translate="no">'+esc(s)+'</span>'
function recordText(s,rec){
 const {tag,question,city}=rec?.input||{}
 if(city&&s===rec.desc&&s?.includes('　'+city+' · ')){
  const at=s.indexOf('　'+city+' · ')+1
  return esc(s.slice(0,at))+GXPlaces.recordLabel(city)+esc(s.slice(at+city.length))
 }
 if(tag&&tag!=='示例'&&s?.startsWith(tag+' · '))return original(tag)+esc(s.slice(tag.length))
 if(s&&s===question&&!s.startsWith('观梅占 · 辰年十二月'))return original(s)
 return esc(s)
}
function records(){GXCollection.render()}
function saveRecord(){
 if(!current)return
 const arr=loadRecords()
 if(!arr.some(x=>x.id===current.id)&&!commit([{...current,at:Date.now()},...arr]))return
 $('#save').innerHTML=icon('check')+'已保存'
 notify('记录已保存在本机')
}
function resultTop(titleText){
 const exists=loadRecords().some(x=>x.id===current.id)
 return '<div class="wrap page result">'+topbar(recordText(titleText,current),recordText(current.desc,current),btn('edit',({yi:'重新起卦',meihua:'重新起卦',tarot:'重新抽牌',dice:'重新投掷'})[page]||'修改资料')+btn('print','打印','print')+'<button class="btn primary" id="save" data-act="save">'+(exists?icon('check')+'已保存':icon('save')+'保存记录')+'</button>')
}
function route(id,data=null){
 if(!Object.hasOwn(titles,id))id='home'
 if(modal.open)modal.close()
 if($('#editionDialog')?.open)$('#editionDialog').close()
 GXHome.stop();cancelJoint();page=id;current=data;header();document.title=title(page)+' · 观星阁'
 if(data){if(page==='ai')jointReport(data);else if(page==='yi')yiResult(data);else if(page==='meihua')meihuaResult(data);else if(page==='dice')openDice(data);else if(page==='tarot')openTarot(data);else chartResult(data)}
 else if(id==='home')home()
 else if(id==='records')records()
 else if(id==='meihua')meihuaHome()
 else if(id==='dice')diceHome()
 else if(id==='tarot')tarotHome()
 else if(['ai','astro','bazi','qimen'].includes(id))chartForm(id)
 else bookPage(id)
 window.scrollTo(0,0)
}
function visit(id,data=null){
 history.pushState(null,'','#'+id)
 route(id,data)
}
function closeToolNav(){
 $('.nav')?.classList.remove('open')
 $('.tools .menu')?.setAttribute('aria-expanded','false')
}
function init(){
 saved=loadRecords()
 window.onpopstate=()=>route(location.hash.slice(1))
 if(document.createElement){
  const back=document.createElement('button')
  back.type='button';back.className='return-top';back.hidden=true;back.dataset.act='pageTop'
  back.setAttribute('aria-label','返回页首')
  back.innerHTML=vector('<path d="m5 14 7-7 7 7M12 7v12M6 3h12"/>')
  document.body.appendChild(back)
  const refreshBack=()=>{
   const hide=window.scrollY<Math.max(640,innerHeight*.88)||page==='home'||document.activeElement?.matches('textarea,input')
   if(back.hidden!==!!hide)back.hidden=!!hide
  }
  window.addEventListener('scroll',refreshBack,{passive:true})
  document.addEventListener('focusin',refreshBack)
  document.addEventListener('focusout',refreshBack)
  document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!modal.open&&$('.nav.open')){closeToolNav();$('.tools .menu')?.focus()}
  })
 }
 route(location.hash.slice(1))
 modal.addEventListener('click',e=>{if(e.target===modal&&e.clientX!==0){let rect=modal.getBoundingClientRect();if(e.clientX<rect.x||e.clientX>rect.right||e.clientY<rect.y||e.clientY>rect.bottom)modal.close()}})
 document.addEventListener('click',e=>{
 let b=e.target.closest('[data-act]')
 if(b?.dataset.act!=='menu'&&$('.nav.open'))closeToolNav()
 if(!b)return
 const [a,v]=b.dataset.act.split(':')
 if(a==='editions')return GXEditions.open()
 if(a==='edition')return GXEditions.choose(v)
 if(a==='editionClose')return $('#editionDialog').close()
 if(GXHome.act(a,b))return
 if((page==='meihua'||page==='yi')&&divineAction(a))return
 if(page==='dice'&&diceAction(a))return
 if(page==='tarot'&&tarotAction(a))return
 switch(a){
 case 'language':return GXLocale.toggle()
 case 'go':return visit(v)
 case 'menu':b.setAttribute('aria-expanded',$('.nav').classList.toggle('open'));return
 case 'close':return modal.close()
 case 'help':return help()
 case 'sky':return skyModal()
 case 'sound':return window.GXSound.toggle().catch(()=>notify('浏览器未能播放配乐。'))
 case 'save':return saveRecord()
 case 'print':return window.print()
 case 'edit':if(page==='ai')cancelJoint();return ['yi','meihua','dice','tarot'].includes(page)?visit(page):chartForm(page,current.input)
 case 'open':return visit(saved[v].type,saved[v])
 case 'del':return showModal('删除这条记录？','<p>'+recordText(saved[v].name,saved[v])+'</p><p class="meta">删除后无法恢复。</p><div class="actions">'+btn('close','取消')+btn('delete:'+v,'确认删除','','btn primary')+'</div>')
 case 'delete':return GXCollection.update(Number(v),true)
 case 'pin':return GXCollection.update(Number(v),false)
 case 'recReset':return GXCollection.render(true)
 case 'lunaMonth':return GXMonth.open(Number(v))
 case 'lunaDay':return GXMonth.pick(Number(v))
 case 'pageTop':window.scrollTo({top:0,behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return
 default:return a.startsWith('joint')?jointAction(a,v,b):bookAction(a,v,b)
 }
 })
 setInterval(()=>{if(page==='home'){$('.stamp').innerHTML=calendar();$('#todaySky').innerHTML=skyData(Date.now())}},60000)
}
window.addEventListener('beforeprint',()=>{
 if(page==='astro'||page==='ai')$$('.result details:not([open])').forEach(d=>{d.dataset.print='open';d.open=true})
})
window.addEventListener('afterprint',()=>{
 $$('.result details[data-print]').forEach(d=>{d.open=false;delete d.dataset.print})
})
