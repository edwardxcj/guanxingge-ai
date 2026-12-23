'use strict'
const opts=(arr,value)=>arr.map(x=>'<option '+(x===value?'selected':'')+' value="'+esc(x)+'">'+esc(x)+'</option>').join('')
const pillarNames=['年柱','月柱','日柱','时柱']
const methodBtn=()=>btn('help','排盘说明','info','btn sm')
const chartInfo={
 ai:['输入一次出生资料，对照八字与本命星盘，逐条核对事业、财运、感情和流年。','八字与星盘合参','先由本机计算四柱、宫主星、主要相位及指定年度的行运。每条分析都附两份盘面依据，可展开核对。','生成报告后，点「设备端 AI」可读四项综述。点各组编号，能看到十神、星位与取法。'],
 astro:['还原出生时刻的星空，细看星体落座、宫位与相位。','回归黄道 · 整宫制','十星体、上升、天顶和五类主要相位。选择城市后，可用更精确的出生地经纬度替换中心点。','出生时间每差几分钟，上升点便可能移动。时间不详时，请谨慎参考上升和宫位。'],
 bazi:['按出生地与节气交接时刻排出四柱。','子平四柱 · 节气定月','以立春换年，十二节换月。可按钟表时间或真太阳时定日柱和时柱，支持两种子时换日方式。','五行按天干和地支本气计数。强弱与喜忌需另看月令、根气等条件。'],
 qimen:['以问事时地起局，观九宫之中星、门、神的分布。','转盘奇门 · 拆补法','节气定阴阳遁，日符头定三元。中五寄坤二，天禽随天芮。九宫图采用南上北下。','请使用问事发生时的当地时间。流派对置闰、寄宫和换日有不同约定。']
}
// Drafts live only for the lifetime of the tabbed form. A question uses a
// separate clock and title, so opening it should not erase a birth draft.
function chartTarget(drafts,id,next,previous,fields){
 const slot=id==='qimen'?'question':'birth'
 const draft={...previous,...fields}
 // Never reuse an instant or a previous fold with a different wall clock.
 if(previous.date!==draft.date||previous.time!==draft.time||previous.zone!==draft.zone||previous.fold!==fields.fold){
  delete draft.ms
  if(fields.fold==null)delete draft.fold
 }
 if(id==='astro'){draft.late=previous.late??true;draft.solar=previous.solar??false}
 drafts[slot]=draft
 if(next==='qimen')return drafts.question||{...draft,...stamp(Date.now(),draft.zone),tag:'',fold:undefined,ms:undefined}
 if(id==='qimen')return drafts.birth||lastForm||{...draft,date:'',time:'',tag:'',fold:undefined,ms:undefined}
 return draft
}
function chartClockInfo(x,ms){
 const off=fmtOff(stamp(ms,x.zone).offset)
 let html='<div><span>当地时差</span> <b>'+off+'</b> · <span>含历史夏令时规则</span></div>'
 if(x.solar&&x.lon!==''&&Number.isFinite(x.lon)&&Math.abs(x.lon)<=180){
  const solar=solarClock(ms,x.lon)
  const seconds=(Date.parse(solar.date+'T'+solar.time+'Z')-Date.parse(x.date+'T'+x.time+'Z'))/1000
  const duration=Math.abs(seconds),two=n=>String(Math.floor(n)).padStart(2,'0')
  const diff=two(duration/3600)+':'+two(duration/60%60)+':'+two(duration%60)
  html+='<div><span>真太阳时</span> <b>'+solar.date+' '+solar.time+'</b> <span>较钟表时间</span> '+(seconds<0?'−':'+')+diff+'</div>'
  if(solar.date!==x.date)html+='<div class="place-warning">真太阳时已跨日，请核对日期。</div>'
 }
 return html
}
function chartForm(id,preset,drafts={}){
 let joint=id==='ai',isAstro=id==='astro',q=id==='qimen', f=preset||(q?nowForm():lastForm||{...nowForm('Asia/Shanghai',Cities[0]),date:'',time:''})
 let [sub,method,detail,tip]=chartInfo[id]
 if(joint&&!staticSite)tip='生成报告后，可以展开依据，或在「连续追问」里选一个问题开始对话。'
 let tabs=['ai','astro','bazi','qimen'].map(k=>btn('switch:'+k,title(k),'',id===k?'on':'')).join('')
 app.innerHTML='<div class="wrap page">'+topbar(joint?'AI 联合解盘':title(id),sub,(joint?btn('jointSample','试用示例','','btn sm'):isAstro?go('signs','十二星座','','btn sm'):'')+methodBtn())+
 '<div class="columns formcols"><section class="panel"><div class="tabs">'+tabs+'</div>'+
 '<form id="chart"><div class="fields">'+
 '<label class="span">'+(q?'所问事项':'称呼')+'<small>选填</small><input name="tag" placeholder="'+(q?'记下此刻想梳理的问题':'用于区分你的排盘记录')+'" maxlength="70" value="'+esc(f.tag)+'"></label>'+
 '<label>'+(q?'起局':'出生')+'日期 · 公历<input required name="date" type="date" min="1900-01-01" max="2100-12-31" value="'+esc(f.date)+'"></label>'+
 '<label>'+(q?'起局':'出生')+'时间 · 当地<input required name="time" type="time" step="1" value="'+esc(f.time)+'"></label>'+
 GXPlaces.field(f.city,q)+'<label>时区<select name="zone">'+opts(zones,f.zone)+'</select></label>'+
 '<details id="place-adjust" class="span" '+(f.city==='自定义'||f.lat===''||f.lon===''?'open':'')+'><summary><span>校准位置</span><small id="place-point"></small></summary>'+
 '<div class="fields"><label>纬度 · 北正南负<input required type="number" step="any" min="-89.999999" max="89.999999" name="lat" value="'+esc(f.lat)+'"></label><label>经度 · 东正西负<input required type="number" step="any" min="-180" max="180" name="lon" value="'+esc(f.lon)+'"></label></div><small>经纬度为参考点，可改成实际地点的坐标。</small></details>'+
 '<div id="place-check" class="span" hidden><span id="place-warning"></span><button type="button" id="place-reset">恢复地点默认值</button></div>'+
 (isAstro?'':'<label>日时依据<select name="solar"><option value="off">当地钟表时间</option><option value="on" '+(f.solar?'selected':'')+'>当地真太阳时</option></select></label><label>换日规则<select name="late"><option value="on">子初换日 · 23 时</option><option value="off" '+(!f.late?'selected':'')+'>午夜换日 · 0 时</option></select></label>')+
 (joint?yearFields(f):'')+
 '</div><div id="offset" class="meta"></div><div id="clock-readout" class="meta" aria-live="polite"></div><div id="error" role="alert"></div><div class="spread formbuttons">'+btn('now','使用当前时间','clock','link')+'<button type="submit" class="btn primary">'+icon('compass')+({ai:'生成本机报告',astro:'生成星盘',bazi:'排出八字',qimen:'起局排盘'})[id]+'</button></div></form></section>'+
 '<aside class="panel side"><div class="sideArt">'+instrument(({ai:4,astro:2,bazi:6,qimen:5})[id])+'</div><h2>'+method+'</h2><p>'+detail+'</p><p>'+tip+'</p><div class="note">出生资料在本机计算。点「保存记录」后，命盘会保存在当前浏览器。</div></aside></div></div>'
 let form=$('#chart'),el=form.elements
 function value(){
 let x=Object.fromEntries(new FormData(form).entries())
 return {...x,tag:x.tag.trim(),lat:x.lat===''?'':Number(x.lat),lon:x.lon===''?'':Number(x.lon),solar:x.solar==='on',late:isAstro?true:x.late==='on'}
 }
 const adjust=$('#place-adjust'),check=$('#place-check')
 let foldKey=''
 function locationPreview(x){
  const ref=GXPlaces.reference(x.city)
  const point=$('#place-point')
  const custom=ref&&(ref.lat!==x.lat||ref.lon!==x.lon),different=ref&&ref.zone!==x.zone
  const coord=(n,a,b)=>Math.abs(n)+'°'+(n<0?a:b)
  point.textContent=Number.isFinite(x.lat)&&Number.isFinite(x.lon)?coord(x.lat,'S','N')+'　'+coord(x.lon,'W','E'):'请填写经纬度'
  check.hidden=!custom&&!different
  $('#place-warning').textContent=different?'时区与所选地点不同，请核对。':custom?'已手动校准':''
 }
 function sync(){
  const x=value(),offset=$('#offset'),readout=$('#clock-readout')
  locationPreview(x)
  $('#error').textContent='';readout.innerHTML=''
  const key=[x.date,x.time,x.zone].join('/')
  if(key!==foldKey){offset.innerHTML='';foldKey=key}
  if(!x.date||!x.time){
   readout.textContent=q?'按起局地当时的钟表时间填写，无需自行调整夏令时。':'按出生地当时的钟表时间填写，无需自行调整夏令时。'
   return
  }
  try{
   const list=instants(x.date,x.time,x.zone)
   if(list.length===1){readout.innerHTML=chartClockInfo(x,list[0]);return}
   if(!el.fold){
    const same=f.date===x.date&&f.time===x.time&&f.zone===x.zone
    const occurrence=same&&f.fold!=null?f.fold:String(list.indexOf(f.ms))
    offset.innerHTML='<label>这个钟点出现了两次，请选择<select name="fold" required><option value="">请选择</option>'+list.map((ms,i)=>'<option value="'+i+'" '+(occurrence===String(i)?'selected':'')+'>'+(i?'第二次':'第一次')+' · '+fmtOff(stamp(ms,x.zone).offset)+'</option>').join('')+'</select></label>'
   }
   if(el.fold.value!=='')readout.innerHTML=chartClockInfo(x,list[Number(el.fold.value)])
  }catch(e){$('#error').textContent=e.message}
 }
 GXPlaces.bind(form,q,sync)
 $('#place-reset').onclick=()=>{
  const ref=GXPlaces.reference(el.city.value)
  if(ref){GXPlaces.apply(el,ref);sync();adjust.querySelector('summary').focus()}
 }
 form.addEventListener('invalid',e=>{if(e.target===el.lat||e.target===el.lon)adjust.open=true},true)
 form.oninput=e=>{
  if(!['tag','city','gender','year','late'].includes(e.target.name))sync()
  else if(!['tag','city'].includes(e.target.name))$('#error').textContent=''
 }
 $('[data-act="now"]').onclick=()=>{
  const now=Date.now(),{date,time}=stamp(now,el.zone.value)
  el.date.value=date;el.time.value=time;sync()
  if(el.fold){
   const occurrence=instants(date,time,el.zone.value).findIndex(ms=>Math.abs(ms-now)<1000)
   if(occurrence>=0){el.fold.value=String(occurrence);sync()}
  }
 }
 $$('[data-act^="switch:"]').forEach(b=>b.onclick=()=>{
 let k=b.dataset.act.split(':')[1];if(k===id)return
 const p=chartTarget(drafts,id,k,f,value())
 history.pushState(null,'','#'+k);page=k;header();document.title=title(k)+' · 观星阁';chartForm(k,p,drafts)
 })
 form.onsubmit=e=>{
 e.preventDefault();let x=value()
 try{
 x.ms=instants(x.date,x.time,x.zone)[Number(x.fold||0)]
 if(joint){startJoint(x);return}
 if(!q)lastForm=x
 const d=x.date+' '+x.time+'　'+x.city+' · '+fmtOff(stamp(x.ms,x.zone).offset)
 const record={type:id,input:x,id:crypto.randomUUID(),name:(x.tag?x.tag+' · ':'')+title(id),desc:d}
 current=record;chartResult(record)
 }catch(err){$('#error').textContent=err.message}
 }
 sync();window.scrollTo(0,0)
}
function chartResult(record){
 const x=record.input,isAstro=record.type==='astro'
 const {date,time}=x.solar?solarClock(x.ms,x.lon):x
 const html=isAstro?western(Astro.chart(x.ms,x.lat,x.lon)):eastern(East[page](date,time,x.ms,x.late),x,date,time)
 app.innerHTML=resultTop(record.name)+'<div class="spread methodline"><div>'+esc(x.zone)+'　'+Math.abs(x.lat)+'°'+(x.lat>=0?'N':'S')+'　'+Math.abs(x.lon)+'°'+(x.lon>=0?'E':'W')+'　·　'+chartInfo[page][1]+'</div><div class="actions">'+(page!=='qimen'?btn('jointFrom','AI 联合解盘','spark','btn primary sm'):'')+methodBtn()+'</div>'+'</div>'+html+'</div>'
 window.scrollTo(0,0)
}
const note=text=>'<div class="note">'+text+'</div>'
const titleRow=text=>'<h2 class="subtitle">'+text+'</h2>'
function western(chart){
 let {asc,mc,planets,aspects}=chart,all=[...planets,{key:'Asc',name:'上升',lon:asc},{key:'MC',name:'天顶',lon:mc}]
 return '<div class="columns astrocols"><div class="panel center"><div class="wheel">'+wheel(chart)+'</div><small>ASC 上升　MC 天顶　R 逆行<br>蓝线为六合与拱相，红线为刑相与对冲，金色为合相。</small></div>'+
 '<div class="panel">'+titleRow('星体与轴点')+'<table><thead><tr><th>星体</th><th>星座与度分</th><th>宫位</th></tr></thead><tbody>'+all.map(p=>'<tr><td>'+p.name+(p.retro?' <small class="warm">R</small>':'')+'</td><td>'+Astro.format(p.lon)+'</td><td>'+(p.house?'第 '+p.house+' 宫':'轴点')+'</td></tr>').join('')+'</tbody></table></div></div>'+
 '<div class="columns extra"><div class="panel">'+titleRow('落座与宫位解读')+[all[0],all[1],all[10],all[11],...all.slice(2,10)].map((p,i)=>'<details '+(!i?'open':'')+'><summary>'+p.name+' · '+Astro.sign(p.lon)+(p.house?' · 第 '+p.house+' 宫':'')+'</summary><p>'+Astro.reading(p.key,p.lon,p.house)+'</p></details>').join('')+'</div><div class="panel">'+titleRow('主要相位')+'<p class="meta">按容许度从小到大排列，点击展开象征解读。</p>'+aspects.map((a,i)=>'<details '+(!i?'open':'')+'><summary>'+a.a+' '+a.name+' '+a.b+'　'+a.degree+'° <small>偏差 '+a.orb.toFixed(2)+'°</small></summary><p>'+Astro.aspectReading(a)+'</p></details>').join('')+(aspects.length?'':'<p>当前容许度内没有主要相位。</p>')+'</div></div>'
}
const elemColor={木:'#87d7b4',火:'#f59985',土:'#dfb78b',金:'#f6e6b5',水:'#8ebeff'}
const masterText=['甲木以乔木为象，重方向与生长。为长期目标留一段不被打断的时间。','乙木以藤蔓、花草为象，重应变与联结。找出可借助的支持，也划清自己的界限。','丙火以太阳为象，取明朗与分享之意。主动表达的同时，给别人留下回应的空间。','丁火以灯烛为象，取专注与照料之意。想一想，哪一件小事值得持续投入？','戊土以山岳为象，重稳定与承担。分清哪些责任确实需要你来承担。','己土以田园为象，重培育与调和。给一段重要的关系留出照料的时间。','庚金以未经锻造的金属为象，重决断与磨炼。行动前先把判断的依据写下来。','辛金以珠玉为象，重细节与修饰。检查标准是否与眼前任务相称。','壬水以江海为象，重流动与汇聚。为不同的想法找到共同方向。','癸水以雨露为象，重观察与滋养。把细微的感受说清楚，再与事实相互核对。']
const doorsText={休门:'休整、调和。适合回顾节奏与恢复所需的条件。',生门:'生长、积累。看看手边有哪些资源可以逐步培育。',伤门:'冲劲与摩擦。先辨明争议，给行动留下缓冲。',杜门:'闭藏与界限。检查哪些信息需要保护，哪些需要共享。',景门:'形象、文书与呈现。核对表达的内容和他人看到的是否一致。',死门:'结束与停滞。适合梳理该收尾的事项，门名不预示人身吉凶。',惊门:'意外、言语。先分辨消息来源，再决定如何回应。',开门:'开放、沟通。寻找可以明确提出请求的对象和渠道。'}
function eastern(r,x,date,time){
 const p=r.pillars
 let foot=note((x.solar?'真太阳时':'当地钟表时间')+'　'+date+' '+time+'　·　'+(x.late?'23 时换日':'0 时换日')+'　·　对应农历'+r.lunar+'<br>节气交接（UTC+8）　'+r.term+' '+r.termStart+'　／　'+r.nextTerm+' '+r.nextStart)
 if(page==='qimen'){
 return '<div class="columns qColumns"><div class="panel">'+titleRow((r.ju>0?'阳遁':'阴遁')+'一二三四五六七八九'[Math.abs(r.ju)-1]+'局 · '+r.term+r.yuan)+'<div class="qgrid">'+r.palaces.map(v=>'<div class="pal '+(r.chiefNum===v.num?'chief':'')+'"><small>'+v.name+v.num+' · '+v.direction+'</small>'+(v.num===5?'<p>中宫</p><b>'+v.earth+'</b>':'<div>'+v.spirit+'</div><div>'+v.star+'　'+v.sky+'</div><b>'+v.door+'　'+v.earth+'</b>')+'</div>').join('')+'</div><small>南上北下。各宫依次列八神、九星与天盘干、八门与地盘干。天芮禽为天芮携天禽。</small></div>'+
 '<div class="panel">'+titleRow('起局信息')+'<table><tbody>'+[['四柱',p.map(v=>v.gz).join('　')],['符头',r.fuTou],['旬首',r.xun],['值符',r.chief+' · '+r.chiefNum+' 宫'],['值使',r.envoy+' · '+r.envoyNum+' 宫'],['时空亡',r.void],['驿马',r.horse]].map(row=>'<tr><th>'+row[0]+'</th><td>'+row[1]+'</td></tr>').join('')+'</tbody></table><h3>值使门取象</h3><p>'+r.envoy+'位于'+r.palaces.find(v=>v.num===r.envoyNum).direction+'，取象于'+doorsText[r.envoy]+'</p>'+note('方向仅表示盘面落宫。时家奇门属于传统象数体系，不能据此判断现实事件的成败或安全。')+'</div></div>'+foot
 }
 const row=(name,fn)=>'<tr><th>'+name+'</th>'+p.map(v=>'<td>'+fn(v)+'</td>').join('')+'</tr>'
 const gz=i=>v=>'<strong style="color:'+elemColor[v.elements[i]]+'">'+v.gz[i]+'</strong>'
 return '<div class="columns bazicols"><div class="panel">'+titleRow('四柱命盘')+'<table class="bz"><thead><tr><th>四柱</th>'+pillarNames.map(n=>'<th>'+n+'</th>').join('')+'</tr></thead><tbody>'+row('主星',v=>v.god)+row('天干',gz(0))+row('地支',gz(1))+row('五行',v=>v.elements)+row('藏干',v=>[...v.hidden].join(' '))+row('副星',v=>v.hiddenGods.join('<br>'))+row('纳音',v=>v.nayin)+row('空亡',v=>v.void)+'</tbody></table></div><div class="panel">'+titleRow('五行分布')+
 Object.entries(r.counts).map(([el,n])=>'<div class="meter"><span>'+el+'</span><div><i style="background:'+elemColor[el]+';width:'+12.5*n+'%"></i></div><span>'+n+'</span></div>').join('')+
 '<p class="meta">天干、地支各计一次，地支取本气。数字不代表五行强弱，也不能直接据此判定喜忌。</p><h3>日主 · '+r.dayMaster+p[2].elements[0]+'</h3><p>'+masterText['甲乙丙丁戊己庚辛壬癸'.indexOf(r.dayMaster)]+'</p>'+note('月令为'+p[1].gz[1]+'，本气'+p[1].hidden[0]+'相对日主为'+p[1].hiddenGods[0]+'。十神按日干与其他天干的生克和阴阳关系排定。')+'</div></div>'+foot+cycles(x.ms)
}
function cycles(ms){
 const d=new Date(ms+28800000),base=Solar.fromYmdHms(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),d.getUTCHours(),d.getUTCMinutes(),d.getUTCSeconds()).getLunar().getEightChar()
 const charts=[base.getYun(1,2),base.getYun(0,2)].sort((a,b)=>Number(b.isForward())-Number(a.isForward()))
 return '<section class="panel extra">'+titleRow('大运与流年')+'<p class="meta">两种传统排法并列供对照。阳年男、阴年女顺排，阴年男、阳年女逆排。顺排数至下一节，逆排回溯上一节，按分钟折算，三日为一年。起运时间按 UTC+8 计算，年份为交运所在公历年，流年干支从该年立春起算。</p><div class="columns extra">'+charts.map(y=>{
 const start=y.getStartSolar().toYmdHms()
 return '<div><h3>'+(y.isForward()?'顺排':'逆排')+' · '+(y.getGender()?'男命':'女命')+'</h3><p>'+y.getStartYear()+' 年 '+y.getStartMonth()+' 个月 '+y.getStartDay()+' 天 '+y.getStartHour()+' 小时起运</p><p class="meta">首运交接约 '+start.slice(0,16)+'（UTC+8）</p>'+y.getDaYun(9).slice(1).map(a=>'<details><summary>'+a.getGanZhi()+'　'+a.getStartYear()+' 年起</summary><div class="years">'+list(10,i=>{
 const year=a.getStartYear()+i
 return '<span>'+year+'　'+'甲乙丙丁戊己庚辛壬癸'[(year-4)%10]+'子丑寅卯辰巳午未申酉戌亥'[(year-4)%12]+'</span>'
 })+'</div></details>').join('')+'</div>'
 }).join('')+'</div></section>'
}
