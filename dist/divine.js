'use strict'
// All dates are civil times at fixed UTC+08:00. Stored inputs reproduce a
// reading without consulting the current clock, even after changing time zone.
const Divine=(()=>{
 const order='乾兑离震巽坎艮坤', branches='子丑寅卯辰巳午未申酉戌亥', cycle='木火土金水'
 const tri=name=>Yi.trigrams.find(t=>t.name===name)
 const hex=(upper,lower)=>Yi.hexagrams.find(h=>h.upper===upper&&h.lower===lower)
 const which=lines=>Yi.hexagrams.find(h=>h.lines.join('')===lines.join(''))
 const mod=(n,b)=>n%b||b
 const diff=(x,y)=>(cycle.indexOf(y)-cycle.indexOf(x)+5)%5
 function calendar({date,time,late=false}){
   if(!/^\d{4}-\d\d-\d\d$/.test(date)||!/^\d\d:\d\d(:\d\d)?$/.test(time))throw Error('请完整填写起卦日期和时间。')
   const iso=date+'T'+time+(time.length===5?':00':'')+'Z'
   const d=new Date(iso)
   if(!isFinite(d)||d.toISOString().slice(0,19)!==iso.slice(0,19)||date<'1900-01-01'||date>'2100-12-31')throw Error('请填写 1900 至 2100 年间的有效日期和时间。')
   const sun=Solar.fromYmdHms(...date.split('-').map(Number),...iso.slice(11,19).split(':').map(Number))
   const l=sun.getLunar(), day=late&&d.getUTCHours()===23?sun.next(1).getLunar():l
   return {year:l.getYearInGanZhi(),month:Math.abs(l.getMonth()),leap:l.getMonth()<0,day:l.getDay(),
    lunar:l.getYearInGanZhi()+'年'+l.getMonthInChinese()+'月'+l.getDayInChinese(),hour:l.getTimeZhi(),
    dayGz:day.getDayInGanZhi(),xun:day.getDayXun(),empty:day.getDayXunKong(),monthGz:l.getMonthInGanZhiExact()}
 }
 const orderZhi=s=>branches.indexOf(s)+1
 const links=[
   ['体用比和','体与用五行相同。可以找出双方已有的共识，也检查是否把相似的习惯误当作相同的目标。'],
   ['体生用','体的五行生用，传统上取向外付出之象。列出维持这件事需要投入的时间，再想想能否长期承担。'],
   ['体克用','体的五行克用，可从主动约束条件来理解。哪些环节确实由自己掌握，哪些还需要别人的配合？'],
   ['用克体','用的五行克体，可借来观察外在限制。辨认一个暂时无法改变的条件，并为它留出余地。'],
   ['用生体','用的五行生体，可以留意外部支持。试着找出一项已经落实的帮助，分清口头意向与可用资源。']
 ]
 function relate(body,use){
   const a=tri(body),b=tri(use)
   const index=diff(a.element,b.element)
   return {body:a,use:b,index,label:links[index][0],advice:links[index][1]}
 }
 function mei(input){
   const {method='time',first,second}=input,c=calendar(input)
   const hour=orderZhi(c.hour),year=orderZhi(c.year[1])
   const valid=n=>Number.isSafeInteger(n)&&n>0&&n<=999999999
   if(!['time','object','pair'].includes(method))throw Error('请选择起卦方法。')
   if(method!=='time'&&(!valid(first)||method==='pair'&&!valid(second)))throw Error('报数请填写 1 至 999999999 的整数。')
   const a=method==='time'?year+c.month+c.day:first
   const b=method==='time'?a+hour:method==='object'?hour:second
   const sum=method==='time'?b:a+b
   const upper=order[mod(a,8)-1],lower=order[mod(b,8)-1],pos=mod(sum,6)
   const primary=hex(upper,lower)
   const lines=primary.lines.map((isYang,i)=>i+1===pos?isYang?9:6:isYang?7:8)
   const {changed}=Yi.read(lines)
   const mutual=which([...primary.lines.slice(1,4),...primary.lines.slice(2,5)])
   const still=pos<=3?'upper':'lower',moving=pos<=3?'lower':'upper'
   const body=primary[still]
   return {c,year,hour,a,b,sum,primary,mutual,changed,lines,pos,still,moving,
    base:relate(body,primary[moving]),end:relate(body,changed[moving]),
    inner:[relate(body,mutual.upper),relate(body,mutual.lower)]}
 }
 // 京房八宫. Bit zero is 初爻. 游魂 reverts line four; 归魂 restores
 // the inner trigram, leaving only the fifth line changed from 本宫.
 const masks=[0,1,3,7,15,31,23,16],shis=[6,1,2,3,4,5,4,3]
 const stage=['本宫','一世','二世','三世','四世','五世','游魂','归魂']
 const palaceMap=new Map()
 for(const name of order){
   const base=hex(name,name)
   masks.forEach((mask,i)=>{
     const h=which(base.lines.map((b,k)=>b^((mask>>k)&1)))
     palaceMap.set(h.num,{name,element:tri(name).element,stage:stage[i],shi:shis[i],ying:(shis[i]+2)%6+1,base})
   })
 }
 const jia={
   乾:['甲子寅辰','壬午申戌'],兑:['丁巳卯丑','丁亥酉未'],离:['己卯丑亥','己酉未巳'],震:['庚子寅辰','庚午申戌'],
   巽:['辛丑亥酉','辛未巳卯'],坎:['戊寅辰午','戊申戌子'],艮:['丙辰午申','丙戌子寅'],坤:['乙未巳卯','癸丑亥酉']
 }
 const kin=['兄弟','子孙','妻财','官鬼','父母'],spirits=['青龙','朱雀','勾陈','螣蛇','白虎','玄武']
 const explain=['与宫同五行','宫生爻','宫克爻','爻克宫','爻生宫']
 function six(input){
   const {primary,changed,moving}=Yi.read(input.lines)
   const p=palaceMap.get(primary.num)
   // Records created before date entry was added have no reliable cast day.
   const c=input.date||input.time?calendar(input):null
   const god=c?[0,0,1,1,2,3,4,4,5,5]['甲乙丙丁戊己庚辛壬癸'.indexOf(c.dayGz[0])]:null
   function assign(h,i){
     const key=i<3?jia[h.lower][0]:jia[h.upper][1]
     const zhi=key[i%3+1],element='水土木木土火火土金金土水'[branches.indexOf(zhi)]
     const ix=diff(p.element,element)
     return {gz:key[0]+zhi,zhi,element,kin:kin[ix],why:explain[ix],
       empty:!!c&&c.empty.includes(zhi),broken:!!c&&Math.abs(orderZhi(zhi)-orderZhi(c.monthGz[1]))===6}
   }
   const rows=primary.lines.map((v,i)=>({
     pos:i+1,bit:v,...assign(primary,i),mark:p.shi===i+1?'世':p.ying===i+1?'应':'',
     spirit:c?spirits[(god+i)%6]:'',change:moving.includes(i+1)?assign(changed,i):null
   }))
   const present=new Set(rows.map(r=>r.kin))
   for(const [i,r] of rows.entries()){
     const original=assign(p.base,i)
     if(!present.has(original.kin))r.hidden=original
   }
   return {primary,changed,moving,p,rows,c}
 }
 return {calendar,mei,six,relate,diff}
})()

const dvNow=()=>{
 const value=new Date(Date.now()+8*3600000).toISOString()
 return {date:value.slice(0,10),time:value.slice(11,19)}
}
function divineClock(input=dvNow(),liu=false){
 return '<div class="dvClock"><div class="spread"><span>起卦时间 <small>北京时间 UTC+8</small></span>'+btn('dvNow','取当前时间','','link')+'</div>'+
 '<div class="dvFields"><label>公历日期<input type="date" id="dvDate" required min="1900-01-01" max="2100-12-31" value="'+esc(input.date)+'"></label><label>时刻<input type="time" step="1" id="dvTime" value="'+esc(input.time)+'" required></label></div>'+
 (liu?'<label>占日分界<select id="dvLate"><option value="0">午夜 00 时换日</option><option value="1">子初 23 时换日</option></select></label>':'')+'</div>'
}
function divineReadTime(){
 const t={date:$('#dvDate').value,time:$('#dvTime').value,late:$('#dvLate')?.value==='1'}
 try{Divine.calendar(t);return t}catch(e){notify(e.message);return null}
}
function dvSources(liu){
 const w='https://zh.wikisource.org/zh-hans/'
 return '<div class="dvRefs">'+(liu?ext(w+'增刪卜易','《增删卜易》')+ext('https://mingge.org/zh-tw/compendium/liuyao/method','装卦取法对照'):ext(w+'梅花易數/卷一','《梅花易数》卷一')+ext(w+'梅花易數/卷二','卷二 · 体用'))+ext(w+'周易','《周易》')+'</div>'
}
const dvModes={time:'年月日时',object:'物数配时',pair:'双数起卦'}
const dvInfo={
 time:'按农历年支、月、日之和取上卦，再加时支数取下卦及动爻。正月初一换年，午夜换日，闰月按本月数。',
 object:'可用眼前物件的个数起卦。物数取上卦，时支数取下卦，两数之和取动爻。',
 pair:'依次报两个正整数。第一数取上卦，第二数取下卦，两数之和取动爻。此处用双数约定，不另加时辰。'
}
function dvMode(method){
 $$('.dvTabs button').forEach(b=>{const active=b.dataset.act==='dv'+method;b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active))})
 $('#dvNumbers').hidden=method==='time'
 $('#dvSecond').hidden=method!=='pair'
 $('#dvLabel').textContent=method==='object'?'物件数量':'第一数 · 上卦'
 $('#dvInfo').textContent=dvInfo[method]
}
function meihuaHome(input={}){
 const x=input.date?input:dvNow()
 const number=(id,n)=>'<input type="number" min="1" max="999999999" step="1" inputmode="numeric" placeholder="填写正整数" id="'+id+'" value="'+esc(n??'')+'">'
 app.innerHTML='<div class="wrap page">'+topbar('梅花易数','以时或数起卦，辨体用，察互卦与变卦。',go('hex','六十四卦','book')+go('yi','六爻'))+
 '<div class="columns formcols"><section class="panel"><div class="tabs dvTabs">'+Object.entries(dvModes).map(([k,t])=>btn('dv'+k,t,'','')).join('')+'</div>'+
 '<label>占问事项 <small>选填</small><textarea rows="2" id="question" maxlength="160" placeholder="想通过这个卦了解什么？">'+esc(input.question)+'</textarea></label>'+
 '<div id="dvNumbers" class="dvFields"><label><span id="dvLabel"></span>'+number('dvA',x.first)+'</label><label id="dvSecond">第二数 · 下卦'+number('dvB',x.second)+'</label></div>'+
 divineClock(x)+'<p id="dvInfo" class="meta"></p>'+btn('dvCast','开始起卦','spark','btn primary wide')+'</section>'+
 '<aside class="panel side"><div class="sideArt">'+instrument(0)+'</div><h2>先天八卦数</h2><div class="dvOrder">'+[...'乾兑离震巽坎艮坤'].map((n,i)=>'<span>'+n+' '+(i+1)+'</span>').join('')+'</div>'+
 '<p>卦数除以八，动爻数除以六，余零分别取八和六。地支由子一顺数至亥十二。</p><p>动爻所在的三爻卦为用，另一卦为体。体代表所考察的主体，用代表事情或外在条件。</p>'+btn('dvExample','试读古例 · 观梅占','','link')+dvSources(false)+'</aside></div></div>'
 dvMode(input.method||'time')
}
function dvMake(example=false){
 let x
 if(example)x={method:'time',question:'观梅占 · 辰年十二月十七日申时（取同干支条件的现代日期复算）',date:'2025-01-16',time:'16:00'}
 else{
   const t=divineReadTime()
   if(!t)return
   const method=$('.dvTabs .on').dataset.act.slice(2)
   x={...t,method,question:$('#question').value.trim()}
   if(method!=='time')x.first=Number($('#dvA').value)
   if(method==='pair')x.second=Number($('#dvB').value)
 }
 let d
 try{d=Divine.mei(x)}catch(e){notify(e.message);return}
 current={type:'meihua',id:crypto.randomUUID(),input:x,name:d.primary.full+' 之 '+d.changed.full,desc:x.question||'梅花易数 · '+dvModes[x.method]+' · '+x.date+' '+x.time}
 meihuaResult(current)
}
function divineAction(a){
 switch(a){
 case 'dvNow':{const x=dvNow();$('#dvDate').value=x.date;$('#dvTime').value=x.time;return true}
 case 'dvtime':case 'dvobject':case 'dvpair':dvMode(a.slice(2));return true
 case 'dvCast':dvMake();return true
 case 'dvExample':dvMake(true);return true
 case 'edit':if(page==='meihua'&&current){const x=current.input;current=null;meihuaHome(x);window.scrollTo(0,0);return true}
 }
 return false
}
function meihuaResult(record){
 const x=record.input,d=Divine.mei(x)
 const {primary:h,mutual:m,changed:v,base:b,end:z,c}=d
 const card=(name,g,moving=[])=>'<div class="dvHex"><small>'+name+'</small>'+pict(g.lines,moving)+btn('hex:'+(g.num-1),g.full,'','link')+'<span>'+g.upper+'上 · '+g.lower+'下</span></div>'
 const describe=(role,a)=>'<h3>'+role+' · '+a.label+'</h3><p>体为'+a.body.name+a.body.element+'，用为'+a.use.name+a.use.element+'。'+a.advice+'</p>'
 const method=x.method
 const calc=method==='time'?c.year[1]+'年 '+d.year+' ＋ '+c.month+' 月 ＋ '+c.day+' 日 = '+d.a+'，再加'+c.hour+'时 '+d.hour+' = '+d.b:
   (method==='object'?'物数 '+d.a+' ＋ '+c.hour+'时 '+d.hour:'第一数 '+d.a+' ＋ 第二数 '+d.b)+' = '+d.sum
 const sides=['上互','下互'].map((t,i)=>{
   const q=d.inner[i],u=q.use.name+q.use.element,body=b.body.name+b.body.element
   return t+'为'+u+'，'+[u+'与'+body+'比和',body+'生'+u,body+'克'+u,u+'克'+body,u+'生'+body][q.index]
 }).join('。')
 app.innerHTML=resultTop(record.name)+
 '<div class="columns"><section class="panel"><h2 class="subtitle">三卦 · '+lineNames[d.pos-1]+'动</h2><div class="dvTriplet">'+card('本卦',h,[d.pos])+card('互卦',m)+card('变卦',v)+'</div><p>动爻在'+(d.pos<=3?'下':'上')+'卦，取'+b.use.name+'为用，静卦'+b.body.name+'为体。'+lineNames[d.pos-1]+'由'+(d.lines[d.pos-1]===6?'阴变阳':'阳变阴')+'，'+b.use.name+'变'+z.use.name+'。</p>'+note('点选卦名可查阅完整卦爻辞。金色标出本卦的动爻。')+'</section>'+
 '<section class="panel"><h2 class="subtitle">起卦依据 · '+dvModes[method]+'</h2><p class="meta">'+esc(x.date)+' '+esc(x.time)+' 北京时间<br>农历'+c.lunar+' · '+c.hour+'时</p><p class="dvCalc">'+calc+'</p><table><tbody>'+
 [['上卦',d.a,8,h.upper],['下卦',d.b,8,h.lower],['动爻',d.sum,6,lineNames[d.pos-1]]].map(([key,n,by,result])=>'<tr><th>'+key+'</th><td>'+n+' ÷ '+by+' 余 '+n%by+(!(n%by)?'，取 '+by:'')+'</td><td>'+result+'</td></tr>').join('')+
 '</tbody></table><p class="meta">'+dvInfo[method]+'</p></section></div>'+
 '<div class="columns extra"><section class="panel essay"><h2 class="subtitle">体用与五行</h2>'+describe('本卦',b)+
 '<h3>互卦 · '+m.full+'</h3><p>取本卦二三四爻为下互，三四五爻为上互，与原体卦分别对照。'+sides+'。'+([1,2].includes(h.num)?'本例纯卦仍按同一规则取互，另有改取变卦之互的说法。':'')+'</p>'+describe('变卦',z)+'</section>'+
 '<section class="panel essay"><h2 class="subtitle">卦辞与动爻</h2><h3>'+h.full+'</h3><p>'+h.text+'</p><p>'+h.advice+'</p><h3>'+lineNames[d.pos-1]+'爻辞</h3><p>'+Yao[h.num][d.pos-1]+'</p><h3>变卦 · '+v.full+'</h3><p>'+v.text+'</p><p>'+v.advice+'</p>'+note('体用取象帮助梳理条件与变化，无法据此确定事情的结果。')+dvSources(false)+'</section></div></div>'
 window.scrollTo(0,0)
}

function divineSix(input){
 const {primary,changed,moving,p,rows,c}=Divine.six(input)
 const detail=r=>r.kin+' '+r.gz+r.element
 const slot=r=>detail(r)+(r.empty?' <span class="dvFlag">空</span>':'')+(r.broken?' <span class="dvFlag">破</span>':'')
 const base=r=>lineNames[r.pos-1]+'为'+r.gz+r.element+'，'+r.why+'，取'+r.kin
 const me=rows[p.shi-1],other=rows[p.ying-1]
 const caption=c?esc(input.date)+' '+esc(input.time)+' 北京时间 · '+(input.late?'子初换日':'午夜换日')+' · 农历'+c.lunar+' '+c.hour+'时':'这条旧记录没有起卦日期，保留卦象与纳甲，不补算六神、旬空或月破。'
 const day=c?'<div class="dvDay">'+[['节月',c.monthGz],['占日',c.dayGz],['所在旬',c.xun+'旬'],['旬空',c.empty]].map(([k,v])=>'<span>'+k+' <b>'+v+'</b></span>').join('')+'</div>':''
 const row=r=>'<tr><th>'+lineNames[r.pos-1]+'</th><td>'+(r.spirit||'—')+'</td><td class="dvLine">'+yaoLine(r.bit,!!r.change)+(r.change?'<b>'+(r.bit?'○':'×')+'</b>':'')+'</td><td><strong>'+r.mark+'</strong></td><td>'+slot(r)+'</td><td>'+(r.change?slot(r.change):'—')+'</td><td>'+(r.hidden?slot(r.hidden):'—')+'</td></tr>'
 const list=rows.filter(r=>r.hidden).map(r=>lineNames[r.pos-1]+'伏'+detail(r.hidden))
 const why=c?'<p>'+c.dayGz[0]+'日起'+rows[0].spirit+'，自初爻顺排青龙、朱雀、勾陈、螣蛇、白虎、玄武，循环到上爻。'+c.dayGz+'日属'+c.xun+'旬，旬内未轮到的两支为'+c.empty+'，标「空」。月建取节气月支'+c.monthGz[1]+'，与月建相冲的支标「破」。</p>':''
 return '<section class="panel dvSix"><div class="spread"><h2 class="subtitle">'+p.name+'宫'+p.element+' · '+p.stage+'</h2><span class="meta">'+caption+'</span></div>'+day+
 '<div class="dvScroll" tabindex="0" role="region" aria-label="六爻纳甲表，可横向滚动"><table><thead><tr><th>爻位</th><th>六神</th><th>爻象</th><th>世应</th><th>本卦 · '+primary.full+'</th><th>'+(moving.length?'动化 · '+changed.full:'动化')+'</th><th>伏神</th></tr></thead><tbody>'+[...rows].reverse().map(row).join('')+'</tbody></table></div>'+
 '<p class="meta">自下而上读，○ 为老阳，× 为老阴。动化栏只列动爻对应的变爻，六亲仍按本宫'+p.element+'定。<span class="dvSwipe">左右滑动查看完整表格。</span></p>'+
 '<div class="columns extra"><div><h3>世应 · 自身与对方</h3><p>世居'+base(me)+'。应居'+base(other)+'。'+['世应同属'+me.element+'，五行比和','世爻生应爻','世爻克应爻','应爻克世爻','应爻生世爻'][Divine.diff(me.element,other.element)]+'。可借此审视双方的角色，不单凭生克断成败。</p></div>'+
 '<div><h3>动变与伏神</h3><p>'+(moving.length?rows.filter(r=>r.change).map(r=>lineNames[r.pos-1]+'由'+detail(r)+'化为'+detail(r.change)).join('，')+'。':'六爻皆静，未发生动变。')+(list.length?'以本宫首卦'+p.base.full+'同位补出本卦缺少的六亲，'+list.join('，')+'。':'本卦六亲俱全，无须另取伏神。')+'</p></div></div>'+
 '<details><summary>查阅装卦规则与出处</summary><p>京房八宫以八纯卦为首，从初爻依次累变至五爻，再返变四爻成游魂，复内卦成归魂。世位依次为上、初、二、三、四、五、四、三，应爻相隔三位。</p><p>内卦'+primary.lower+'纳'+rows.slice(0,3).map(r=>r.gz).join('、')+'，外卦'+primary.upper+'纳'+rows.slice(3).map(r=>r.gz).join('、')+'。以'+p.name+'宫'+p.element+'为我，同我兄弟、我生子孙、我克妻财、克我官鬼、生我父母。</p>'+why+dvSources(true)+'</details></section>'
}
