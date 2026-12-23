// Three independent astrological dice. Symbol conventions:
// https://astrodice.ai/astrology-dice-guide-pdf and https://www.astro.com/astrology/in_house2_e.htm
(() => {
'use strict'
const planets=[
 ['太阳','☉','自己的选择','当周围有很多意见时，想一想自己真正想完成什么。','写下一件即使无人称赞也愿意做的事。'],
 ['月亮','☽','情感上的安全感','不安可能来自尚未说出的需要。先给这种感觉取个名字。','把“我有点不安”说得具体些，写下希望得到的回应。'],
 ['水星','☿','信息是否传达到位','同一句话可能有不同理解，值得把听见的原话与自己的推断分开。','把最容易误解的一句话换成具体问题。'],
 ['金星','♀','彼此珍视的东西','吸引力常来自共同的喜好，但表达喜欢的方式可能不同。','举出一次让自己感到被珍惜的小事。'],
 ['火星','♂','主动行动的意愿','想迅速推进的冲动，也许提醒你有一条界限需要说清。','挑一个今天能完成的小动作，先确认它不会越过他人的边界。'],
 ['木星','♃','尚未探索的机会','把眼光放远，看看还有什么选择。热情也需要足够的时间和条件来承接。','找一位做过类似事情的人，问问最容易低估的成本。'],
 ['土星','♄','责任与限制','拖延有时源于责任分配不清，也可能只是时间不够。','分清自己能承诺的事和需要别人配合的事。'],
 ['天王星','♅','改变惯例的空间','某种做法沿用了很久，未必仍然适合眼下的处境。','找一条从未讨论过的惯例，设计一次可以撤回的小试验。'],
 ['海王星','♆','愿望与现实的距离','想象力能提供方向，也可能让人把期待当成已经发生的事。','把已经确认的事实和希望成真的部分分成两列。'],
 ['冥王星','♇','谁在掌握决定权','执着于某个结果，可能与失去主动权的担忧有关。','列出自己能改变的部分，给无法控制的部分留出余地。'],
 ['北交点','☊','还不熟悉的新方向','北交点是月球轨道与黄道的交点之一，现代占星常借它讨论成长。','挑一项想练习却一直回避的小事，先尝试十分钟。'],
 ['南交点','☋','习惯性的应对方式','南交点与北交点相对，常用来观察过去积累的经验和惯性。','想想上次沿用老办法的结果，只保留其中仍有效的一步。']
]
const styles=[
 ['直接说出意图','先表明想做什么，再给对方回应的机会。'],
 ['按稳定的节奏推进','从能长期保持的一小步着手，给改变留出时间。'],
 ['多问一句，比较几种说法','从不同来源了解情况，留意它们在哪里相互矛盾。'],
 ['从感受与归属感入手','选择熟悉而放松的环境，谈谈真正需要的照顾。'],
 ['坦率展示自己的心意','让在意的事被看见，也给别人表达的空间。'],
 ['把问题拆成具体细节','挑出一个可核对的细节，提前想好做到什么程度就够了。'],
 ['把双方的立场摆在一起','寻求共识时，别忘了把自己的期待也说清楚。'],
 ['追问表象背后的动机','在双方都愿意的前提下，谈谈平常绕开的顾虑。'],
 ['换个更长远的角度看','把眼前的得失放到半年后的目标中再看一次。'],
 ['明确分工与时间表','把模糊的承诺变成有负责人和期限的约定。'],
 ['暂时放下惯例，考虑另一种方案','向背景不同的人请教，看看还能怎样安排。'],
 ['用共情和想象力寻找可能','先听完彼此的感受，再核对具体愿望能否实现。']
]
const areas=[
 ['个人选择与形象','当你初次介绍自己时，最想让别人知道什么？'],
 ['个人资源与价值','你愿意把有限的时间、精力和钱用在什么地方？'],
 ['日常交流与学习','最近哪条消息需要重新确认？'],
 ['家庭与居住','哪些生活安排会让你更自在？'],
 ['恋爱、玩乐与创作','哪件事本身就能给你带来乐趣？'],
 ['日常工作与习惯','一周里什么任务总在重复消耗精力？'],
 ['伴侣与一对一合作','双方对这段关系的期待说清了吗？'],
 ['共同资源与信任','共同承担的事情里，谁有决定权，谁承担后果？'],
 ['远行、深造与信念','最近有什么新见闻改变了你坚持的看法？'],
 ['职业方向与公众角色','你想凭哪项能力赢得他人的信任？'],
 ['朋友、社群与共同目标','在一个团队里，你希望得到和提供哪些支持？'],
 ['独处与内在整理','安静下来时，哪件平时被忽略的事浮现出来？']
]
const numerals='一 二 三 四 五 六 七 八 九 十 十一 十二'.split(' ')
const types=['行星','星座','宫位'], roles=['关注什么','如何面对','生活领域']
const groups=[planets,styles.map(([k,d],i)=>[Astro.signs[i],Astro.glyphs[i],k,d]),areas.map(([k,d],i)=>['第'+numerals[i]+'宫',String(i+1),k,d])]
const examples=['这次合作需要先谈清什么？','怎样让彼此的沟通更顺畅？','最近的学习计划该怎样调整？']
function draw(){
  const a=new Uint8Array(1)
  return groups.map(()=>{do{crypto.getRandomValues(a)}while(a[0]>=252);return a[0]%12})
}
function read(faces){
  if(!Array.isArray(faces)||faces.length!==3||![0,1,2].every(i=>Number.isInteger(faces[i])&&faces[i]>=0&&faces[i]<12))throw new Error('无效的骰面')
  const items=groups.map((g,i)=>g[faces[i]])
  const [p,s,h]=items
  return {items,desc:items.map(v=>v[0]).join(' · '),summary:h[0]+'对应'+h[2]+'。在这个范围里，'+p[0]+'提示你留意'+p[2]+'。借用'+s[0]+'的方式，可以试着'+s[2]+'。',action:p[4]}
}

// Orthographic projection of 12 regular pentagons. Each face is drawn in its
// own tangent plane so its engraved symbol rolls with the gemstone.
const tau=2*Math.PI, seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0)
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const ring=seq(5,i=>[2*Math.cos((i-.75)*tau/5)/Math.sqrt(5),2*Math.sin((i-.75)*tau/5)/Math.sqrt(5),1/Math.sqrt(5)])
const half=[[0,0,1],...ring]
const normals=half.concat(half.map(v=>v.map(n=>-n)))
const planes=normals.map(n=>{
 const other=normals.find(u=>Math.abs(dot(n,u)-1/Math.sqrt(5))<1e-5)
 const a=other.map((v,i)=>(v*Math.sqrt(5)-n[i])/2)
 const b=cross(n,a), ang=.75*tau/5
 const x=a.map((v,i)=>v*Math.cos(ang)+b[i]*Math.sin(ang))
 return [n,x,cross(n,x)]
})
const poly=seq(5,i=>[Math.cos(tau*(i/5-.25))*48,Math.sin(tau*(i/5-.25))*48].join(',')).join(' ')
// Brushed bronze, midnight blue and garnet enamel on an obsidian core.
// Light is shared in camera space; a facet's normal governs its reflection.
const colors=[[33,[89,63,37]],[195,[36,68,79]],[352,[87,35,38]]], fmt=n=>+n.toFixed(3)
const pentagon=(fill,scale=1,line='none',width=0)=>'<polygon points="'+poly+'" fill="'+fill+'" transform="scale('+scale+')" stroke="'+line+'" stroke-width="'+width+'" stroke-linejoin="round"/>'
const ticks=seq(60,i=>{
 const a=i*tau/60, x=Math.sin(a),y=-Math.cos(a),r=i%5?29.6:28
 return 'M'+fmt(r*x)+' '+fmt(r*y)+'L'+fmt(31*x)+' '+fmt(31*y)
}).join('')
function metal(type){
 const id='dg'+type, gold='url(#'+id+'gold)'
 const gradient=(name,stops)=>'<linearGradient id="'+id+name+'" x1=".22" y1="0" x2=".63" y2="1">'+stops.map(([offset,color,alpha=1])=>'<stop offset="'+offset+'" stop-color="'+color+'" stop-opacity="'+alpha+'"/>').join('')+'</linearGradient>'
 const finish=gradient('gold',[[0,'#bc8845'],[.14,'#fff4ce'],[.31,'#cc9650'],[.47,'#f7d89c'],[.6,'#fff8dc'],[.82,'#bb8749'],[1,'#f4d594']])+
  gradient('edge',[[0,'#f1c58b'],[.14,'#fffada'],[.25,'#996735'],[.33,'#e1bd87'],[.54,'#76502d'],[.74,'#fff0c1'],[.83,'#d8a361'],[1,'#76512c']])+
  gradient('lens',[[0,'#fffced',.73],[.15,'#fff4e0',.27],[.34,'#f6ebe1',.05],[.35,'#030302',.24],[.52,'#010101',.7],[.79,'#000000',.05],[.93,'#f5d5b5',.08],[1,'#fff1cf',.37]])+
  gradient('gloss',[[0,'#fffde8',.95],[.25,'#fff5e9',.58],[.32,'#fff3df',.35],[.37,'#ffedc7',.5],[.4,'#ffe9c5',.09],[.54,'#ffffff',0],[.89,'#ffffff',0],[1,'#ffdbac',.18]])
 const highlight='<radialGradient id="'+id+'spark"><stop stop-color="#fffde9"/><stop offset=".14" stop-color="#fff5c2" stop-opacity=".88"/><stop offset=".42" stop-color="#ffcc75" stop-opacity=".31"/><stop offset="1" stop-color="#ffbd68" stop-opacity="0"/></radialGradient>'
 const etching=pentagon('none',.862,gold,.66)+
  '<circle r="27" fill="none" stroke="'+gold+'" stroke-width=".58"/>'+
  '<path d="'+ticks+'" stroke="'+gold+'" stroke-width=".64"/>'+
  seq(5,i=>'<g transform="rotate('+i*72+')"><path d="M-10 -29Q-3 -31 0 -39Q3 -31 10 -29Q3 -30 0 -33Q-3 -30 -10 -29Z" fill="'+gold+'"/><circle cy="-35" r="1.35" fill="#fff8e1"/></g>').join('')
 return '<defs>'+finish+highlight+'<g id="'+id+'etch">'+etching+'</g></defs>'
}
const metals=seq(colors.length,metal)
function gem(type,face,t=0){
 const [,tone]=colors[type], id='dg'+type
 const u=t*(type===1?-1:1), ax=u*tau*(1+type*.19), ay=u*tau*1.3
 const rotate=([x,y,z])=>{
   const yy=y*Math.cos(ax)-z*Math.sin(ax),zz=y*Math.sin(ax)+z*Math.cos(ax)
   return [x*Math.cos(ay)+zz*Math.sin(ay),yy,zz*Math.cos(ay)-x*Math.sin(ay)]
 }
 let body='',spark=''
 const key=[-.56,-.67,.48]
 planes.forEach((p,k)=>{
   const [n,x,y]=p.map(rotate)
   if(n[2]<.003)return
   // Catch light on the two chamfered corners as a face turns toward us.
   if(n[2]>.89) spark='<g opacity="'+fmt(n[2]**32)+'" fill="url(#'+id+'spark)"><circle cx="-45.65" cy="-14.83" r="17"/><path fill="#fffbe6" d="M-57 -6.5L-46.5 -15L-34 -23.3L-45 -14.3Z"/><circle cx="28.2" cy="38.83" r="9"/></g>'
   const m=[...x.slice(0,2),...y.slice(0,2),n[0]*62.833,n[1]*62.833].map(fmt)
   const light=Math.max(0,dot(n,key)), rim=1-n[2]
   const spec=light**12
   const pigment='rgb('+tone.map(c=>Math.round(6+c*(.15+.42*light+.19*rim)+spec*22))+')'
   const symbol=groups[type][(face+k)%12][1]+(type===2?'':'\ufe0e')
   const size=type===2?(symbol.length===1?40:30):39
   const gold='url(#'+id+'gold)',edge='url(#'+id+'edge)'
   body+='<g transform="matrix('+m.join(' ')+')">'+
     pentagon('#52371d',1,'#dfbc7e',1.4)+pentagon(edge,.988)+
     pentagon(pigment,.91,'#22160c',.96)+pentagon('url(#'+id+'lens)',.894)+
     '<use href="#'+id+'etch" opacity=".81"/>'+
     '<text y="'+fmt(size*.313)+'" text-anchor="middle" fill="'+gold+'" font-size="'+size+'" stroke="'+gold+'" stroke-width=".5" font-family="'+(type===2?'Georgia,serif':'Apple Symbols,Segoe UI Symbol,Noto Sans Symbols 2,serif')+'">'+symbol+'</text>'+
     '<polygon points="'+poly+'" opacity="'+fmt(.048+.67*rim-.61*light*rim)+'" fill="#090604"/>'+
     '<polygon points="'+poly+'" opacity="'+fmt(spec*.86)+'" fill="url(#'+id+'gloss)"/>'+
   '</g>'
 })
 return '<svg viewBox="-86 -86 172 172" aria-hidden="true">'+metals[type]+body+spark+'</svg>'
}

function stage(faces){
 return '<div class="dg-stage">'+groups.map((g,i)=>'<figure style="--dc:'+colors[i][0]+'"><div class="dg-gem">'+gem(i,faces?faces[i]:[0,8,6][i])+'</div><figcaption><strong>'+(faces?g[faces[i]][0]:types[i]+'骰')+'</strong><small>'+roles[i]+'</small></figcaption></figure>').join('')+'</div>'
}
const intro=()=>topbar('占星骰子','一问三骰。行星指向主题，星座提示方式，宫位落在生活的具体场景。',btn('diceHelp','解读方法','info'))
const footer='<p class="dg-foot meta">三颗十二面骰独立随机投掷，共 1,728 种组合。解读属于文化象征，供自我探索，不预示确定结果。</p>'
function home(question=''){
 current=null
 app.innerHTML='<div class="wrap page dg">'+intro()+'<section id="diceBoard" class="panel">'+
 '<form id="dgForm"><label for="dgQ">想问的事 <small>选填</small></label><input id="dgQ" maxlength="120" autocomplete="off" value="'+esc(question)+'" placeholder="此刻，我最需要留意什么？"><div class="dg-options"><small>试试问</small>'+examples.map((q,i)=>btn('diceExample'+i,['合作','感情','学习'][i],'','link')).join('')+'</div></form>'+stage()+
 '<div class="actions dg-actions">'+btn('diceRoll','投掷星骰','spark','btn primary')+'</div><div class="dg-live" role="status"></div></section>'+footer+'</div>'
 $('#dgForm').onsubmit=e=>{e.preventDefault();roll()}
}
function open(record){
 let reading
 try {reading=read(record.input.faces)} catch {home();notify('骰子记录不完整，请重新投掷。');return}
 current=record
 const {question,faces}=record.input
 const exists=loadRecords().some(v=>v.id===current.id)
 const save='<button class="btn primary" id="save" data-act="save">'+(exists?icon('check')+'已保存':icon('save')+'保存记录')+'</button>'
 app.innerHTML='<div class="wrap page result dg">'+intro()+'<section id="diceBoard" class="panel dg-result">'+
 '<h2 class="dg-question">'+(question?'<span translate="no">'+esc(question)+'</span>':'此刻，我最需要留意什么？')+'</h2>'+stage(faces)+
 '<div class="dg-reading"><h2 tabindex="-1" id="dgTitle">'+reading.desc+'</h2><p>'+reading.summary+'</p><p><b class="gold">试试看　</b>'+reading.action+'</p></div>'+
 '<div class="actions dg-actions">'+save+btn('diceRoll','重新投掷','spark')+btn('diceChange','换个问题')+btn('print','打印','print')+'</div><div class="dg-live" role="status"></div></section>'+
 '<div class="dg-cards">'+reading.items.map(([name,,key,body],i)=>'<section class="panel"><small>'+types[i]+' · '+roles[i]+'</small><h3>'+name+'</h3><b>'+key+'</b><p>'+body+'</p></section>').join('')+'</div>'+footer+'</div>'
}
function roll(){
 const board=$('#diceBoard')
 if(!board||board.dataset.rolling)return
 let faces, id
 try{faces=draw();id=crypto.randomUUID()}catch{notify('浏览器未提供安全随机数，请使用安全连接后重试。');return}
 const question=$('#dgQ')?.value.trim()??current?.input?.question??''
 const record={type:'dice',input:{question,faces},id,name:question||'占星骰子',desc:read(faces).desc}
 board.dataset.rolling='1'
 board.querySelectorAll('input,button').forEach(b=>b.disabled=true)
 const dice=board.querySelectorAll('.dg-gem')
 board.querySelector('.dg-live').textContent='星骰转动中…'
 const finish=()=>{open(record);$('#dgTitle').focus({preventScroll:true})}
 if(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches){finish();return}
 const start=performance.now()
 function tick(now){
   if(!board.isConnected||page!=='dice')return
   const t=Math.max(0,now-start)
   if(t>=850){finish();return}
   dice.forEach((el,i)=>{
     const f=Math.min(1,t/(680+85*i))
     el.innerHTML=gem(i,faces[i],(1-f)**2)
     el.style.transform='translateY('+(-15*Math.abs(Math.sin(f*2*Math.PI))*(1-f))+'%)'
   })
   requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
}
function action(a){
 if(!a.startsWith('dice'))return false
 if(a==='diceRoll')roll()
 else if(a==='diceChange'){home();$('#dgQ').focus()}
 else if(/^diceExample[012]$/.test(a)){const el=$('#dgQ');el.value=GXLocale.text(examples[+a.slice(-1)]);el.focus()}
 else if(a==='diceHelp')showModal('星骰怎么读？','<p>先问一件你能参与改变的事。例如，把“他会不会来找我”改为“下一次交流时，我可以怎样表达需要”。</p><h3>行星、星座、宫位</h3><p>行星骰提示关注的主题，包含日月、八颗行星及南北月交点。星座骰提示处理方式，宫位骰提示生活场景。只读每颗骰子正面朝向你的符号。</p><h3>示例 · 水星、天秤座、第七宫</h3><p>水星关联信息，天秤座看重平衡，第七宫对应一对一关系。如果问合作，试着让双方各自复述一次交付标准，找出理解不同的地方。</p><p class="meta">问题只用来帮助你对照解读，不改变随机结果。骰面与本命星盘无关。只有点选保存，问题和结果才会写入本机记录。</p><p class="meta">延伸阅读　'+ext('https://astrodice.ai/astrology-dice-guide-pdf','星骰的三种符号')+'　'+ext('https://www.astro.com/astrology/in_house2_e.htm','十二宫位')+'</p>')
 else return false
 return true
}
Object.assign(globalThis,{diceHome:()=>home(),diceAction:action,openDice:open})
})()
