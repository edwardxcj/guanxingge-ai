'use strict'
function help(){
 showModal('计算方法与资料来源','<div class="essay"><p>支持公历 1900 至 2100 年。输入为当地钟表时间，未填写秒时按整分。靠近交节、换座、换时辰或夏令时边界，请核对原始记录。</p>'+
 '<h3>天文与星盘</h3><p>'+ext('https://github.com/cosinekitty/astronomy/tree/master/source/js','Astronomy Engine 2.1.19')+' 计算地心视黄经。采用回归黄道，以春分点为零度，上升所在星座为第一宫。合相、对冲容许度 8°，刑、拱 6°，六合 4°。逆行用前后各一小时的位移估算，留点附近可能不稳定。高纬度上升点也可能对时间很敏感。首页插画为装饰，实时月相见「今日天象」。</p>'+
 '<h3>时间与地点</h3><p>大陆区县参考 '+ext('https://github.com/xiangyuecn/AreaCity-JsSpider-StatsGov','AreaCity')+'（MIT）。坐标为行政区代表点，可按实际出生地手动调整。</p><p>使用浏览器的 IANA 时区数据。中国大陆城市默认北京时间，早年时区资料可能不完整。城市中心坐标参考 '+ext('https://www.geonames.org/','GeoNames')+'（'+ext('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+'），经筛选、汉化与取整。真太阳时以当地太阳时角加十二小时计算，参见'+ext('https://aa.usno.navy.mil/faq/eqtime','美国海军天文台说明')+'。</p>'+
 '<h3>八字与奇门</h3><p>采用 '+ext('https://github.com/6tail/lunar-javascript','lunar-javascript 1.7.9')+' 推算农历、干支与节气。立春换年、十二节换月，取实际交节时刻。日时可选真太阳时，农历显示按所选日期查算。子初与午夜换日影响日柱，子时干支均从 23 时连排。时家奇门依拆补法起局，日符头定元，中五寄坤，天禽随芮。参阅'+ext('https://zh.wikisource.org/zh-hans/遁甲演義_(四庫全書本)/卷1','《遁甲演义》')+'。</p>'+
 '<h3>周易与传统解读</h3><p>采用三钱法与通行本卦序，卦爻辞为简体整理，版本之间存在异文与断句差异。参看'+ext('https://zh.wikisource.org/zh-hans/周易','《周易》')+'、'+ext('https://zh.wikisource.org/zh-hans/周易正義','《周易正义》')+'。解读为象征联想，供研习与自我梳理，不具有确定的预测效力。</p><h3>本地记录</h3><p>点选保存后，资料以明文存入本浏览器，可在「我的记录」删除。共用设备请谨慎保存。打印可通过系统打印面板另存为 PDF。</p></div>')
}
function bookPage(k){
 if(k==='yi')return castPage()
 if(k==='study')return library()
 if(k==='hex')return hexList()
 if(k==='bagua')return trigrams()
 if(k==='signs')return zodiac()
}
function bookAction(act,v,b){
 switch(act){
 case 'article':{
 let s=Study[v]
 showModal(s.title,'<div class="essay"><small>'+s.category+'　·　'+s.summary+'</small>'+s.sections.map(([h,p])=>'<h3>'+h+'</h3><p>'+p+'</p>').join('')+'<h3>延伸阅读</h3>'+s.sources.map(([name,url])=>'<p>'+ext(url,name)+'</p>').join('')+'</div>');break}
 case 'hex':return showHex(Yi.hexagrams[v])
 case 'trigram':return selectTri(+v)
 case 'sign':return signText(+v)
 case 'filter':$$('.filterbar button').forEach(c=>c.classList.toggle('on',c===b));fillLibrary();break
 case 'castmode':return changeMode(v)
 case 'cast':return castNow()
 case 'toss':return toss()
 case 'clearCoins':return changeMode('step')
 }
}
function library(){
 let cats=['全部','玄学','神学','易经','占星','八字','奇门']
 app.innerHTML='<div class="wrap page">'+topbar('玄学典藏','从经典原文、概念辨析和排盘实例入手，逐篇研习。',go('hex','六十四卦','book'))+'<div class="spread controls"><div class="filterbar">'+cats.map((c,i)=>btn('filter:'+c,c,'',i?'':'on')).join('')+'</div><input type="search" id="query" placeholder="搜索标题或正文" aria-label="搜索文章"></div><div id="slist" class="library"></div></div>'
 $('#query').oninput=fillLibrary;fillLibrary()
}
function fillLibrary(){
 let q=$('#query').value.trim().toLowerCase(),cat=$('.filterbar .on').dataset.act.slice(7)
 $('#slist').innerHTML=Study.map((a,i)=>(cat==='全部'||a.category===cat)&&[a.title,a.summary,...a.sections.flat()].some(t=>t.toLowerCase().includes(q)||GXLocale.text(t).toLowerCase().includes(q))?btn('article:'+i,'<small>'+a.category+'</small><h3>'+a.title+'</h3><p>'+a.summary+'</p>','','panel entry'):'').join('')||'<p class="dim">这个分类下未找到文章，请更换关键词或切换分类。</p>'
}
const lineNames=['初爻','二爻','三爻','四爻','五爻','上爻']
const lineType={6:'老阴',7:'少阳',8:'少阴',9:'老阳'}
const yaoLine=(v,moving=false)=>'<span class="yaoline '+(v?'yang':'yin')+(moving?' moving':'')+'"></span>'
const pict=(lines,moving=[])=>'<div class="pict" aria-label="自下而上 '+lines.map(x=>x?'阳':'阴').join('')+'">'+lines.map((v,i)=>yaoLine(v,moving.includes(i+1))).reverse().join('')+'</div>'
function hexList(){
 app.innerHTML='<div class="wrap page">'+topbar('六十四卦','按通行本卦序排列，点选任一卦查阅卦辞、爻辞和白话解读。',go('yi','六爻起卦','spark'))+
 '<div class="controls"><input id="query" type="search" placeholder="输入序号、卦名或上下卦名" aria-label="搜索卦象"></div><div id="hlist" class="hexlist"></div></div>'
 const update=()=>{let q=$('#query').value.trim()
 $('#hlist').innerHTML=Yi.hexagrams.map((h,i)=>[h.full,h.upper+h.lower,String(h.num)].some(v=>v.includes(q)||GXLocale.text(v).toLowerCase().includes(q.toLowerCase()))?btn('hex:'+i,pict(h.lines)+'<span>'+h.num+' · '+h.full+'</span>','','hexitem'):'').join('')||'<p>没有匹配的卦象。</p>'}
 $('#query').oninput=update;update()
}
function showHex(h){
 showModal('第'+h.num+'卦 · '+h.full,'<div class="essay"><div class="hexdetail">'+pict(h.lines)+'<span>'+h.upper+'上'+h.lower+'下</span></div><h3>卦辞</h3><p>'+h.text+'</p><h3>爻辞</h3>'+Yao[h.num].map(t=>'<p>'+t+'</p>').join('')+special(h)+'<h3>白话解读</h3><p>'+h.advice+'</p></div>')
}
function special(h){return h.num===1?'<p>用九：见群龙无首，吉。</p>':h.num===2?'<p>用六：利永贞。</p>':''}
let mode='auto',coins=[]
function castPage(){
 app.innerHTML='<div class="wrap page">'+topbar('六爻','三钱六掷，自下而上成卦。依京房八宫纳甲，列世应、六亲与六神。',go('hex','六十四卦','book')+go('bagua','太极八卦'))+
 '<div class="columns formcols"><div class="panel"><label>占问事项<small>选填</small><textarea id="question" rows="3" maxlength="160" placeholder="例如，推进这次合作前，我还需要了解什么？"></textarea></label>'+divineClock(dvNow(),true)+'<div class="tabs coinTabs">'+[['auto','一键起卦'],['step','逐爻投掷'],['manual','手动录入']].map(([k,t])=>btn('castmode:'+k,t,'','')).join('')+'</div><div id="coinPanel"></div></div><aside class="panel side"><div class="sideArt">'+instrument(1)+'</div><h2>三钱起卦法</h2><p>每枚钱一面记 2，另一面记 3。三枚相加得一爻，共投六次。</p><p>6 为老阴，7 为少阳，8 为少阴，9 为老阳。老阴变阳，老阳变阴，少阴与少阳不变。</p>'+note('可用实物钱币手动录入，也可用浏览器随机模拟。卦象适合从不同角度思考问题，不预示必然结果。')+dvSources(true)+'</aside></div></div>'
 changeMode('auto')
}
function changeMode(v){
 mode=v;coins=[]
 $$('.coinTabs button').forEach(b=>b.classList.toggle('on',b.dataset.act==='castmode:'+v))
 $('#coinPanel').innerHTML=mode==='manual'?'<p class="meta">按投掷先后，从初爻到上爻填写。</p><div class="manual">'+lineNames.map((n,i)=>'<label>'+n+'<select aria-label="'+n+'">'+[6,7,8,9].map(x=>'<option value="'+x+'" '+(x===7?'selected':'')+'>'+x+' · '+lineType[x]+'</option>').join('')+'</select></label>').join('')+'</div>'+btn('cast','查看卦象','book','btn primary wide'):mode==='auto'?'<p>默想一件具体的事，准备好后一次投出六爻。</p>'+btn('cast','开始起卦','spark','btn primary wide'):''
 if(mode==='step')coinBoard()
}
function toss(){
 if(coins.length>=6)return
 coins.push(Array.from(crypto.getRandomValues(new Uint8Array(3)),n=>2+(n&1)));coinBoard()
}
const total=arr=>arr.reduce((a,b)=>a+b,0)
function coinBoard(){
 $('#coinPanel').innerHTML='<div aria-live="polite">'+[5,4,3,2,1,0].map(i=>{
 const v=coins[i]&&total(coins[i])
 return '<div class="coinline"><span>'+lineNames[i]+'</span>'+(v?yaoLine(v%2,v===6||v===9)+'<span>'+coins[i].join(' + ')+' = '+v+'　'+lineType[v]+'</span>':'<small>待投掷</small>')+'</div>'
 }).join('')+'</div><div class="spread formbuttons">'+btn('clearCoins','重置','','link')+(coins.length===6?btn('cast','查看卦象','book','btn primary'):btn('toss','投掷'+lineNames[coins.length],'spark','btn primary'))+'</div>'
}
function castNow(){
 const t=divineReadTime();if(!t)return
 const lines=mode==='auto'?Yi.cast():mode==='step'?coins.map(total):$$('.manual select').map(e=>Number(e.value))
 const {primary,changed,moving}=Yi.read(lines)
 const question=$('#question').value.trim()
 const record={type:'yi',id:crypto.randomUUID(),input:{lines,question,...t,mode},name:primary.full+(moving.length?' 之 '+changed.full:' · 静卦'),desc:question||'三钱法　·　'+t.date+' '+t.time+' 北京时间'}
 current=record;yiResult(record)
}
function yiResult(record){
 const {lines}=record.input,{primary,changed,moving}=Yi.read(lines)
 let sheet=(h,isPrimary)=>'<section class="panel essay"><h2 class="subtitle">'+(isPrimary?'本卦':'变卦')+' · '+h.full+'</h2><div class="hexdetail">'+pict(h.lines,isPrimary?moving:[])+'<div>第 '+h.num+' 卦<br>'+h.upper+'上'+h.lower+'下</div></div><h3>卦辞</h3><p>'+h.text+'</p><h3>象意参考</h3><p>'+h.advice+'</p><div class="actions">'+btn('hex:'+(h.num-1),'查看全部爻辞','book','btn sm')+'</div></section>'
 app.innerHTML=resultTop(record.name)+divineSix(record.input)+'<div class="columns extra">'+sheet(primary,true)+(moving.length?sheet(changed,false):'<section class="panel essay"><h2 class="subtitle">六爻皆静</h2><p>本次没有老阴或老阳，卦象保持不变。可从本卦的上下卦入手，观察两种意象怎样共同描述当下的处境。</p></section>')+'</div><section class="panel essay extra"><h2 class="subtitle">'+(moving.length?'动爻与爻辞':'六爻记录')+'</h2><p>自下而上　'+lines.map(v=>v+' '+lineType[v]).join('　')+'</p>'+moving.map(i=>'<p>'+Yao[primary.num][i-1]+'</p>').join('')+(moving.length===6?special(primary):'')+note(moving.length?'本卦金色爻为动爻。可先对照本卦理解原有处境，再思考动爻与变卦提示的变化。':'本卦六爻均为少阴或少阳。')+'</section></div>'
 window.scrollTo(0,0)
}
function trigrams(){
 app.innerHTML='<div class="wrap page">'+topbar('太极八卦','后天八卦采用南上北下，点选卦象查看三爻结构与取象。',go('hex','六十四卦','book'))+
 '<div class="columns"><div class="panel"><div class="trigrid">'+[7,0,1,6,-1,2,5,4,3].map(i=>i<0?'<div class="center"><svg viewBox="-31 -31 62 62">'+taiji('#efcc91')+'</svg></div>':btn('trigram:'+i,pict(Yi.trigrams[i].lines)+Yi.trigrams[i].name+' · '+Yi.trigrams[i].direction,'','hexitem')).join('')+'</div></div><div class="panel essay" id="triText"></div></div></div>'
 selectTri(0)
}
function selectTri(i){
 $$('.trigrid button').forEach(b=>b.classList.toggle('on',b.dataset.act==='trigram:'+i))
 const t=Yi.trigrams[i]
 $('#triText').innerHTML=titleRow(t.name+'为'+t.nature)+'<p>方位　'+t.direction+'　·　五行属'+t.element+'</p><h3>从初爻读起</h3><p>'+t.lines.map((n,i)=>['下','中','上'][i]+'爻为'+(n?'阳':'阴')).join('，')+'。实线为阳，断线为阴。</p><h3>卦象</h3><p>'+t.meaning+'</p>'+note('太极图以阴阳相抱、各含一点对方的颜色表示相互依存。三爻有八种组合，两个三爻卦上下相重，就得到六十四卦。')+'<div class="actions">'+btn('hex:'+Yi.hexagrams.findIndex(h=>h.upper===t.name&&h.lower===t.name),'查看'+t.name+'卦','book','btn sm')+'</div>'
}
function zodiac(){
 app.innerHTML='<div class="wrap page">'+topbar('十二星座','依回归黄道划分，每个星座占 30°。选择星座查看传统象征。',go('astro','生成我的星盘','compass','btn primary'))+
 '<div class="columns"><div class="panel"><div class="signgrid">'+Astro.signs.map((n,i)=>btn('sign:'+i,'<svg viewBox="-17 -17 34 34" width="32" height="32" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round"><path d="'+signPaths[i]+'"/></svg>'+n,'','hexitem')).join('')+'</div></div><div id="signText" class="panel essay"></div></div></div>'
 signText(Astro.signs.indexOf(moon(Date.now()).sun.split(' ')[0]))
}
function signText(i){
 $$('.signgrid button').forEach(b=>b.classList.toggle('on',b.dataset.act==='sign:'+i))
 $('#signText').innerHTML=titleRow(Astro.signs[i]+' · '+30*i+'° 至 '+30*(i+1)+'°')+'<p>'+'火土风水'[i%4]+'象　·　'+['基本','固定','变动'][i%3]+'模式　·　传统守护星 '+['火星','金星','水星','月亮','太阳','水星','金星','火星','木星','土星','土星','木星'][i]+'</p><h3>太阳落在'+Astro.signs[i]+'</h3><p>'+Astro.reading('Sun',30*i)+'</p><h3>月亮落在'+Astro.signs[i]+'</h3><p>'+Astro.reading('Moon',30*i)+'</p><h3>上升落在'+Astro.signs[i]+'</h3><p>'+Astro.reading('Asc',30*i)+'</p>'+note('黄经区间包含起点，不含终点。太阳进入各星座的时刻每年略有不同，出生在交界日期请用本命星盘核对。')
}
