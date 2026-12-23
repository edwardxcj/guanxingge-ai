// Numbering and suits follow the Waite–Smith tradition. Art and reflective
// readings are original. A reversal can mean friction, excess or release.
;(() => {
'use strict'
const majors = [
  '愚人|带着好奇踏入未知|冲动或迟疑挡住了第一步|先做一次容易撤回的小尝试|给尝试划一条安全边界',
  '魔术师|把现有本领变成行动|手段与初衷渐渐脱节|用手边的工具完成一个样本|把承诺和实际能交付的事逐条核对',
  '女祭司|静下来倾听细微感受|猜测掩盖了真实感受|给还说不清的感受写几行日记|把观察所得与猜测分开记录',
  '皇后|耐心照料带来成长|照顾他人耗尽了自己|为一件在意的事安排固定的照料时间|把一项照料任务交给可信的人',
  '皇帝|边界和秩序提供支撑|过度控制压缩了余地|明确一件事由谁作最后决定|放开一项无关紧要的规定',
  '教皇|借传统经验找到方向|既有规范需要重新审视|向有实践经验的人请教一个具体难题|追问惯例最初为了解决什么问题',
  '恋人|价值一致让选择更清楚|心意与承诺之间有落差|各自说出这次选择最看重的东西|说清自己暂时做不到的承诺',
  '战车|不同力量可以朝同一目标前进|赶进度时容易失去方向|为眼前目标定一个可验证的里程碑|删减一个互相冲突的目标',
  '力量|温和而坚定地面对冲动|压抑感受消耗了耐心|下一次回应前先停一会儿|给难以启齿的情绪起一个准确的名字',
  '隐士|独处使判断渐渐清晰|独自思考变成与人隔绝|留一段没有通知打扰的时间|和可信的人分享一个还没想通的问题',
  '命运之轮|外部条件正在变化|同一种困局反复出现|区分能主动改变和需要等待的条件|找出上两次困局共同的起点',
  '正义|依据与责任需要相称|判断受到了双重标准影响|把约定和实际行动并排核对|交换双方立场再检验一次标准',
  '倒吊人|暂缓行动换来新的视角|等待逐渐失去原本的目的|从局外人的角度重述问题|给等待规定一个重新评估的日期',
  '死神|一个阶段收尾，为转变留出空间|舍不得放下已经结束的阶段|为旧安排做好最后一次交接|只保留旧安排中仍然有用的一部分',
  '节制|适度调和有助于持续|两端失衡，节奏难以维持|试行一周较温和的安排|先减轻负担最重的那个环节',
  '恶魔|即时满足可能伴随隐形代价|逐渐看清束缚并争取自主|记录习惯被触发的时刻和随后的代价|为自己保留一次说不的机会',
  '高塔|意外暴露了原有结构的薄弱处|害怕变化让修补一再推迟|先核实哪一项前提已经发生变化|优先处理一处已知的小隐患',
  '星星|信心从细小的恢复中生长|对未来的信心暂时不足|记录今天已有的一点进展|把远期愿望拆成今天能完成的事',
  '月亮|不确定中直觉与疑虑交织|模糊的线索开始变得清楚|给最担心的猜想找一种替代解释|核实最近浮现的一条新信息',
  '太阳|坦率表达带来活力|急着展示成果，忽略了自己的感受|与一位同行分享小小的成功|做一件不需要展示给别人看的事',
  '审判|回顾经历后重新作出回应|自责让决定停在原地|写下从上次选择中学到的教训|把一句自我批评改成可改进的行为',
  '世界|经验整合，一个循环趋于完整|还有未完成的收尾工作|整理出可以带到下一阶段的经验|列出最后一项尚未交代清楚的细节'
]
const groups = [
 ['权杖','行动与创造',[
  '灵感有了萌芽|热情尚未找到出口|用十分钟做一个原型|先去掉一个启动障碍',
  '站在岔路口规划前景|对熟悉环境有些依赖|把两个方向的条件写在纸上|尝试一次低成本的探索',
  '尝试正在等待外界回应|期待的进展暂时延后|邀请圈外人试用成果|重新确认交付所需的条件',
  '阶段成果值得一起庆祝|对归属的期待存在差异|和参与者共同回顾成果|问问大家怎样才感觉被接纳',
  '不同主张彼此碰撞|回避分歧留下隐忧|把争论变成两个可比较的方案|让发言较少的人先说看法',
  '努力得到公开认可|过分依赖外界评价|明确感谢一位贡献者|写出自己的成功标准',
  '坚持立场需要勇气|四面应战消耗了精力|说清最值得坚持的一项原则|退出一场无关紧要的争论',
  '消息与行动正在加速|信息传递出现延误|确认下一步由谁接手|核实对方有没有收到原始信息',
  '过往经验让人更有韧性|警觉过久带来了疲惫|把有效的防备措施保留下来|安排一个可以放松戒备的时段',
  '责任集中在少数人身上|过重任务有机会卸下|指出一项可以共同分担的任务|和接手的人约定交接细节',
  '新鲜感点燃探索意愿|开头很多却难以持续|报名一次入门体验|只挑一个兴趣练习一周',
  '冒险精神推动快速尝试|冲得太快容易失去耐心|带上一个简明计划出发|行动前先定停止条件',
  '自信和热情有感染力|比较让自信摇摆|主动邀请一位伙伴参与|记下自己独有的贡献',
  '愿景正在凝聚人心|强势推进忽略他人节奏|把长远目标讲成具体的一步|让合作者自己决定实现方式'
 ]],
 ['圣杯','情感与联结',[
  '情感有了新的流动|心意难以自然表达|用一句真诚的话表达善意|先私下写出真正想说的话',
  '两个人有机会平等回应|双方期待尚未对齐|各自说出最期待的回应|确认彼此能接受的交往频率',
  '朋友与社群提供支持|圈子里的压力开始变大|和一位老朋友分享好消息|给自己留出拒绝邀约的余地',
  '暂时退开有助于辨认需要|兴趣开始重新苏醒|看看眼前哪份好意被忽略了|尝试接受一个小邀请',
  '失落占据了主要注意力|遗憾逐渐有了安放之处|承认失去的部分，再看看还剩什么|恢复一项曾带来安慰的日常活动',
  '往日的善意仍有影响|回忆可能被过分美化|把曾收到的照顾传给别人|也记下当时让人不适的细节',
  '丰富想象带来很多可能|选项渐少，取舍变得清晰|给每个愿望补上一项现实条件|删去与核心需要无关的选项',
  '内心开始寻找新的意义|想离开又害怕失去熟悉感|列出当前安排无法回应的需要|给留与走各写一个充分理由',
  '愿望得到回应后的满足|得到之后仍有空落感|花些时间享受已经拥有的成果|分辨自己期待的是体验还是认可',
  '共同愿景带来归属感|理想图景遮住个体差异|约一次彼此都喜欢的共同活动|问问每个人各自需要什么',
  '细腻感受带来意外灵感|担心受伤使表达变得曲折|用一段文字表达好奇|向对方澄清一句含糊的话',
  '愿意主动传达心意|想象走在了实际了解之前|发出一份允许对方婉拒的邀请|核实对方亲口说过的内容',
  '共情帮助理解别人的处境|吸收太多他人的情绪|先听对方把经历说完|分清哪些感受属于自己',
  '情绪与判断能够并存|表面平静下还有难言之处|先描述感受再谈解决办法|找一个放心的场合说出不满'
 ]],
 ['宝剑','思考与沟通',[
  '关键问题开始清晰|论点中有尚未厘清的假设|用一句话定义真正的问题|查证支撑结论的首要证据',
  '两个立场陷入僵持|回避已久的选择浮出水面|说出两种选择各自的代价|找出一个尚可协商的条件',
  '伤心的事实需要被承认|旧伤有机会逐渐松动|分开写下事实与受伤的感受|给自己留出恢复的时间',
  '休息有利于整理思绪|心里仍然很难停下来|安排一段不处理消息的空白|睡前把待办留到纸上',
  '争胜可能损伤合作|冲突后有机会修复|估算赢下争论会失去什么|主动承担自己可以修正的部分',
  '离开争执，向平稳过渡|旧问题随新环境而来|写明离开旧处境要带走的经验|处理一件尚未完成的交接',
  '策略需要兼顾坦诚|隐去的信息值得重新说明|分清必要保密与应当告知的内容|补充一条影响他人决定的信息',
  '对限制的认识可能过于绝对|重新看见自己的选择权|检查哪条限制还没有被验证|独立做一个可逆的小决定',
  '反复担忧放大了压力|担忧有了可以倾诉的出口|区分已经发生和可能发生的事|把一个具体担心告诉可信的人',
  '一段艰难过程走到尽头|恢复期仍需耐心|停止一项已无效果的重复尝试|先恢复最基本的日常节奏',
  '好奇心推动细致提问|过度猜测干扰倾听|提出一个可以直接验证的问题|复述对方原话再下判断',
  '果断表达切入要点|言语过快容易造成误解|先陈述最重要的一点|发送消息前读一遍语气',
  '清楚的界限保护独立判断|防御让表达显得疏远|给一次拒绝配上简短的理由|在纠正前先承认对方的处境',
  '逻辑与标准帮助决断|规则压过了具体情境|公开自己采用的判断标准|为这条规则寻找一个合理例外'
 ]],
 ['星币','资源与实践',[
  '具体机会具备初步条件|想法还缺少落地条件|列出启动所需的最少资源|核实眼下真正可用的时间',
  '多项事务需要灵活平衡|频繁切换使人不堪重负|把两项任务错开安排|暂缓优先级较低的一项',
  '分工与技能可以互补|协作标准出现偏差|请有相关经验的人评一次作品|与伙伴统一完成标准',
  '保留资源带来安全感|紧握已有资源也有代价|明确日常需要保留的余量|看看哪些闲置工具可以共享',
  '资源不足让人感到孤立|可用的支持开始显现|列出一个能提出具体求助的对象|了解现有支持的使用方式',
  '互助与回馈需要平衡|付出可能附有隐性条件|说清此次帮助是否期待回报|确认自己是否能自由拒绝',
  '投入需要时间显出效果|等待使人怀疑原有方向|约定下次评估的具体指标|检查原先的目标是否仍然合适',
  '专注练习正在打磨本领|过分追求细节拖慢进度|只练一个能得到反馈的动作|设定达到即可停手的标准',
  '长期积累带来独立空间|体面背后可能付出过多|给自己安排一段自主支配的时间|比较维持现状所需的精力',
  '长期传承需要共同基础|代际期待存在不同|把实用经验整理给后来者|分清家人期待与个人选择',
  '学习有了实际用途|计划停留在准备阶段|选一项生活中的小问题练手|约定第一次交出草稿的时间',
  '稳定节奏让承诺可以兑现|重复流程渐渐失去弹性|定一个每天都能完成的步骤|删去一道没有明确作用的流程',
  '务实照料改善日常生活|照料负担挤压个人空间|整理一处经常使用的空间|为自己的需要预留时间',
  '稳健管理让成果得以延续|过度看重拥有和掌控|记录一套可供别人接手的流程|把一项决定权交还给参与者'
 ]]
]
const ranks='王牌 二 三 四 五 六 七 八 九 十 侍从 骑士 王后 国王'.split(' ')
const numbers='0 I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI'.split(' ')
const cards=majors.map((s,i)=>({name:s.split('|')[0],meaning:s.split('|').slice(1),group:'大阿尔卡那',rank:numbers[i],suit:-1}))
groups.forEach(([suit,theme,rows],j)=>rows.forEach((s,i)=>cards.push({name:suit+ranks[i],meaning:s.split('|'),group:suit+' · '+theme,rank:i===0?'A':i<10?numbers[i+1]:['P','N','Q','K'][i-10],suit:j,index:i})))
// Original etched emblems. The common reverse has no rank or suit data.
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const path=(d,fill='none',stroke='')=>'<path d="'+d+'" fill="'+fill+'"'+(stroke?' stroke="'+stroke+'"':'')+'/>'
const circle=(r,x=0,y=0,fill='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
const turn=(a,body)=>'<g transform="rotate('+a+')">'+body+'</g>'
const radial=(n,body)=>repeat(n,i=>turn(i*360/n,body))
const light='<path fill="currentColor" stroke="none" d="M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10"/>'
const framing=path('M-43-78H43V78H-43ZM-38-59V-69Q-34-68-32-73H32Q34-68 38-69V-59')+
 repeat(2,i=>turn(i*180,path('M-41-44Q-36-69 0-69Q36-69 41-44M-41-52Q-20-71 0-58Q20-71 41-52M-40-74-31-65M40-74 31-65M-39-38V38M39-38V38')+
 '<g transform="translate(0 -62) scale(.55)">'+light+'</g>'))
const backArt=circle(30)+circle(33)+radial(12,path('M0-34 4-38 0-44-4-38Z M0-16V-30'))+
 circle(25)+turn(15,radial(6,path('M0-21Q-12-8 0 0Q12-8 0-21')))+circle(10)+light+
 repeat(2,i=>turn(i*180,path('M-18-43Q0-66 18-43M-11-42Q0-53 11-42M-32-34Q-29-49-13-52M32-34Q29-49 13-52')))

// In the face plates, one unit is 1/184 of the card width. All paint servers
// are local to the card. The deck has no duplicate cards in a spread.
const ink='#0b0b0d',metal='url(#@foil)',hatch='url(#@hatch)',jewel='url(#@glass)'
const at=(x,y,k,body)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+body+'</g>'
const pair=body=>body+'<g transform="scale(-1 1)">'+body+'</g>'
const etch=(body,w=.8,opacity=1)=>'<g stroke-width="'+w+'" opacity="'+opacity+'">'+body+'</g>'
const gilt=d=>path(d,metal,'none')
const star=(x,y,k)=>at(x,y,k,gilt('M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10Z'))
const bead=(x,y,r)=>circle(r,x,y,metal)
const mount=(x,y,k)=>at(x,y,k,path('M0-8 5 0 0 8-5 0Z',jewel)+gilt('M0-8V0H-5ZM0 8V0H5Z'))
const petal=path('M0 0Q-7-7-1-19Q6-11 0 0Z',hatch)+path('M0-1Q-2-8-1-15')
const plume=pair(path('M0-1Q7-12 21-13Q16-3 0-1Z',hatch)+gilt('M0-1Q10-8 18-11Q13-6 0-1'))
const sprig=path('M0 1Q-15-11 0-39')+at(0,-31,.66,turn(24,petal))+
 at(-5,-20,.7,turn(-24,petal))+at(-5,-17,.67,turn(39,petal))+at(-3,-6,.67,turn(-53,petal))+at(-4,-7,.53,turn(35,petal))
const vignette=(()=>{
 // Filigree, double rules, curved aperture and a lunation above the rank.
 const corner=path('M-80-89V-130Q-80-134-76-134Q-60-134-60-150H-15M-79-148Q-50-122-71-108Q-81-101-76-117Q-70-135-46-138Q-26-140-26-150')+
  path('M-77-142Q-55-122-35-146Q-56-136-66-146M-78-99Q-75-124-44-132')+
  at(-69,-133,.85,turn(86,petal))+at(-77,-105,.92,turn(30,petal))+
  star(-73,-143,1.05)+bead(-56,-126,1.4)+mount(-80,-84,.65)
 const edge=pair(corner+path('M-81-72V-16M-77-58V-96Q-77-128-20-138M-78-8V-47Q-78-116-15-137')+
  path('M-70-37V-62Q-70-76-60-86M-55-93Q-31-122 0-122')+mount(-80,0,.82)+star(-58,-90,.54))
 const frame='<rect x="-87" y="-157" width="174" height="314" rx="8"/>'+
  '<rect x="-84" y="-154" width="168" height="308" rx="6" stroke-width=".56"/>'+
  etch(edge+turn(180,edge),.85)+etch(pair(path('M-80-76V-11M-80 76V11')),1.3)
 const phase=pair(path('M-11-143a5 5 0 1 1 0 8q-5-4 0-8Z',metal)+
  path('M-25-142a4 4 0 1 0 0 6q-7-3 0-6Z',metal)+bead(-34,-139,.85))
 return frame+phase+circle(5.9,0,-139,hatch)+bead(0,-139,3.5)+
  pair(star(-34,-102,.75)+path('M-62-79Q-39-99-25-100L-46-90Z',hatch)+
   path('M-47-82Q-30-97-8-92M-45-80Q-24-95 0-88M-62-74Q-51-68-67-57')+star(-16,-87,.42))
})()
const landscape=(()=>{
 // Moonlit ridge, hatched peaks and a tapered reflection.
 const peaks=path('M-66 66-55 79-49 76-42 85-34 79-25 87-16 84-5 96 6 93 17 84 22 88 38 76 44 79 57 64 66 72 66 105H-66Z',hatch,'none')+
  path('M-66 66-55 79-49 76-42 85-34 79-25 87-16 84-5 96 6 93 17 84 22 88 38 76 44 79 57 64 66 72')+
  gilt('M-66 66-53 86-38 93-55 79ZM-49 76-42 89-30 98-42 85ZM-34 79-22 93-26 87ZM57 64 35 96 46 86 43 91 57 76 66 79ZM38 76 24 91 35 84 31 90 40 78ZM17 84 3 100 15 90 19 92Z')
 const lake=path('M-67 81Q-47 87-28 96L-4 103H-67M67 83Q49 85 33 96L3 103H67',ink)+
  path('M-65 89-44 95-51 89M67 87 47 94 32 97M-59 99H-34M27 101H53M-51 106H51M-27 109H27M-34 113H-15M17 113H30')+
  gilt('M-20 106 11 105 18 106 4 107ZM-10 109 14 109-2 111ZM-9 113 9 112 0 114ZM-4 116 8 116 0 118Z')
 return '<g clip-path="url(#@coast)">'+circle(13,0,96,metal)+circle(16,0,96)+peaks+lake+'</g>'+
  pair(path('M-58 88Q-36 124 0 124M-43 108Q-27 123-7 128M-30 124Q-25 136-7 139')+
   at(-16,129,.64,turn(-57,petal))+star(-38,116,.45))+mount(0,135,1.63)+circle(7.5,0,135)
})()
const dial=(()=>{
 const marks=radial(12,path('M-1-67 0-72 1-67Z',metal)+bead(0,-77,1.22)+
  turn(15,bead(0,-65.5,.79))+path('M-13-71Q0-74 13-71'))
 const rays=repeat(12,i=>turn(i*30,etch(path('M0-39V-63M3-44 5-63M8-46 11-62M12-46 16-61M17-46 22-59M20-42 27-57'),.63,.73)))
 return etch(circle(74)+circle(69)+circle(66)+circle(63.5)+marks,.84,.86)+rays+
  etch(pair(star(-43,68,.72)+star(-58,57,.44)+star(-52,-68,.52)+bead(-25,75,.8)+bead(-46,-61,.8)),.7)
})()

// Four suit dies. The same dies are struck once per pip, not repeated
// backgrounds behind a changing numeral.
const staff=path('M-2.6-19 0-40 2.6-19 2 33 0 42-2 33Z',metal)+
 path('M0-12V32',ink,ink)+mount(0,-28,.74)+
 pair(path('M3 25Q16 14 10-5Q9-10 17-14Q28-18 26-28')+
 at(11,8,1.18,turn(62,petal))+at(13,-10,1.05,turn(-8,petal))+at(22,-17,.65,turn(44,petal))+
 path('M4 19Q22 8 21-7M4 24Q17 19 21 12')+bead(21,12,1.5))+
 path('M-5 27H5M-5 30H5M-5-16H5M-5-19H5')+star(0,-2,1.09)
const chalice=pair(path('M-20-19Q-35-25-31-10Q-27 0-10 2M-20-16Q-34-22-25-8L-14-4')+
 path('M0 4Q-5 10-2 18Q-1 27-14 28L-16 31H0',metal))+
 path('M-24-25H24Q20 0 0 7Q-20 0-24-25Z',hatch)+
 path('M-23-21H23L22-17H-22Z',metal)+pair(gilt('M-17-14Q-12-2 0 4Q-19 2-20-14Z'))+
 path('M-16 33H16M-6 13H6M-5 17H5')+mount(0,-7,1.11)+bead(0,15,3)+star(0,-36,.68)
const blade=path('M0-48 6-28 3 15H-3L-6-28Z',hatch)+gilt('M0-48V15H-3L-6-28Z')+
 path('M-3 15H3V36H-3ZM-3 21 3 23-3 26 3 29-3 32',hatch)+
 pair(path('M0 14Q-18 19-26 9Q-24 20-11 19L0 18Z',metal)+bead(-23,12,2.1))+
 mount(0,16,1.13)+mount(0,38,.87)+path('M0-27V7',ink,ink)
const coin=circle(34,0,0,ink)+circle(31,0,0,hatch)+circle(24,0,0,jewel)+
 radial(10,mount(0,-27,.34))+path('M0-22 13 18-21-7H21L-13 18Z M0-18 10 14-16-5H16L-10 14Z',metal)+star(0,0,.74)
const suits=[staff,chalice,blade,coin]
const diadem=path('M-35-19-29 13Q0 21 29 13L35-19 19-1 11-13 0-2-11-13-19-1Z',hatch)+
 pair(path('M-37-22Q-25 17 0-25Q-21 25-37-22Z',metal)+bead(-36,-22,2.8)+mount(-20,4,.68))+
 path('M-30 8Q0 16 30 8M-29 17Q0 25 29 17')+mount(0,1,1.85)+bead(0,-26,3)+star(0,-34,.52)
const feather=turn(31,path('M-9 47Q5 7-2-41Q-34-19-16 5L-19-6Q-16 14-6 18L-11 16-5 26Q3 24 11 11L3 15Q24-3 15-17L12-10Q15-25-2-41',hatch)+
 gilt('M-11 48Q0 16-2-40Q7-1-8 48ZM0-28-11-23-1-25ZM1-15 12-22 0-18ZM1-4-16-13-1-7ZM1 6 17-5 0 2ZM0 12-15 0 0 9Z')+
 path('M-5 33Q-14 31-26 15M-4 28Q13 21 21 7'))+star(27,-23,.63)
const helm=path('M-14-29Q-48-31-43 13Q-35-14-16-12ZM-24-30Q-34-51 1-31Q24-21 22-3Q10-16-13-13Z',hatch)+
 path('M-29 10Q-29-24-2-21Q18-21 23-4L19 18 28 31Q-8 27-22 33Z',ink)+
 path('M-15-4 33-12 27 1-10 7Z M-8 7 27 1 18 21-2 19Z',hatch)+
 path('M-4 11V17M1 10V17M6 9V17M11 8V17M16 7V17M20 6V12M-25 19Q-14 22-4 22M-24 24H4')+
 gilt('M-26 4Q-21-27 14-12Q-17-18-19 21ZM-9-2 32-11-3 3Z')+bead(-13,2,3)
const monarchy=path('M-33 18H33L38-11 23 1 17-20 7-7 0-17-7-7-17-20-23 1-38-11Z',hatch)+
 path('M-34 11H34V15H-34Z',metal)+pair(path('M-30-5Q-29-35 0-23Q-23-28-25-1Z',metal)+
 mount(-20,5,.58)+mount(-31,4,.47)+bead(-38,-12,2.5)+bead(-17,-21,2.5))+
 path('M0-20V-39M-6-34H6M-34 22H34')+bead(0,-24,4)+mount(0,1,1.6)
const wing=path('M0 0C11-17 20-6 47-31Q45-20 36-14L44-18Q42-9 26-6L33-7Q21 6 0 7Z',hatch)+
 gilt('M0 4Q21-10 35-12ZM12-4 35-19Q22-9 12-4M5 5 26-4 0 7Z')+
 path('M36-14 19-8M26-6 11-1M6 8Q26 5 31 0')
const wheel=circle(39,0,0,ink)+circle(36,0,0,hatch)+circle(28,0,0,ink)+
 radial(8,path('M-2-10 0-30 2-10Z',metal)+mount(0,-32,.54)+bead(0,-39,2.22))+
 circle(12,0,0,jewel)+circle(8)+star(0,0,.88)
const horn=path('M-41-24Q-16-7 24-6H40V5H24Q-16 6-41 24Z',hatch)+
 path('M-41-24Q-49 0-41 24Q-30 0-41-24ZM36-8H41V7H36ZM-23-13H-19V12H-23Z',metal)+
 gilt('M-35-13Q-9-2 35-3Q-6 2-35-8')+path('M-7-8V7M-11-8V7M19-7V6M22-7V6')
const crescent=path('M4-40A40 40 0 1 0 38 14Q19 22 11 10Q6 9 7 5L10 1 2 1 10-11Q-2-24 4-40Z',hatch)+
 gilt('M-1-38Q-66 5-1 40Q-39 2-1-38ZM-1-35Q-25-1-4 28Q-21-1-1-35Z')+
 path('M8-14Q3-19-3-15M6-12Q2-8-2-13M-4-16Q0-24 4-22M7 6 4 5 8 4')+bead(-13,18,1.33)
const flower=radial(5,path('M0 0Q-16-6-8-17Q-2-23 0-18Q7-23 10-17Q14-7 0 0Z',hatch)+
 gilt('M0 0-4-15 0-6 4-14Z'))+bead(0,0,4)
const windRose=radial(4,path('M0-3-7-7 0-51 7-7Z',hatch)+gilt('M0-51V-3L-7-7Z')+
 turn(45,path('M0-3-6-13 0-33 6-13Z',hatch)+gilt('M0-33V-3L-6-13Z')))+circle(9,0,0,jewel)+star(0,0,.78)

const infinity=path('M0 0C-10-19-30-18-30-1C-30 18-12 17 0 0C12-17 30-18 30 1C30 18 10 19 0 0Z')+
 gilt('M-28-3C-26-17-10-16 1 0C-14-14-21-13-28-3ZM28 3C26 17 10 16-1 0C14 14 21 13 28 3Z')
const keys=turn(32,path('M-3-17H3V42H-3ZM-4 24H-17V42H-12V35H-8V42H-4Z',hatch)+
 path('M-6-8H6M-6-5H6M-6 20H6')+circle(11,0,-27,ink)+circle(7,0,-27,hatch)+star(0,-27,.56))
const trumps=[
 // 0 · A traveller's feather, with a single wild rose.
 feather+at(-24,-13,.78,flower)+path('M-25 6Q-46 14-36 28Q-22 41-18 20')+star(15,32,.64),
 // I · Baton, lemniscate and sparks.
 turn(31,path('M-3-36H3V36H-3Z',metal)+mount(0,-39,1.5)+mount(0,39,1.5))+
 at(0,0,1.45,infinity)+star(-30,-27,.86)+star(28,27,1.17),
 // II · Behind the temple veil.
 pair(path('M-31-28H-40V24H-31ZM-43-31H-28V-27H-43ZM-43 24H-28V28H-43Z',hatch)+path('M-35-24V19')+bead(-35,-35,2.4))+
 at(0,-25,.43,turn(-36,crescent))+path('M-29 2Q0-30 29 2Q0 30-29 2Z',hatch)+circle(12,0,2,jewel)+star(0,2,1.1)+
 path('M-23 16Q0 36 23 16M0 25V34')+mount(0,39,.8),
 // III · Crown, wheat and the sign of Venus.
 at(0,-9,.93,diadem)+pair(at(-19,34,1.08,turn(-29,sprig)))+circle(8,0,24,hatch)+path('M0 32V46M-6 40H6'),
 // IV · A ram on a ceremonial shield.
 path('M-34-27Q0-21 0-35Q0-21 34-27V1Q32 26 0 43Q-32 26-34 1Z',hatch)+
 path('M-29-21Q0-16 0-29Q0-16 29-21V1Q27 24 0 37Q-27 24-29 1Z',ink)+
 pair(path('M0 23Q-4-11-17-11C-30-10-23 11-13 1Q-22 1-18-6Q-7-7-4 23Z',metal)+star(-38,-33,.58))+
 at(0,-35,.44,monarchy)+mount(0,22,.72),
 // V · Crossed keys and a triple cross.
 pair(keys)+path('M0-44V-12M-5-40H5M-9-31H9M-13-22H13')+mount(0,0,1.42)+star(0,34,.72),
 // VI · Two swans sharing a heart-shaped silhouette.
 pair(path('M0 31Q-23 37-45 12Q-34 14-30 5C-47-22-16-47-4-22L-1-16-13-18C-34-17-26 2-11 9Q-3 13 0 31Z',hatch)+
  gilt('M-39 15Q-24 16-23 4Q-7 15-4 27Q-19 12-31 20ZM-30 20Q-13 28 0 28Q-18 34-30 20Z')+
  bead(-11,-22,1.5)+path('M-9-18-1-16-8-22Z',metal))+
 mount(0,-5,1.18)+star(0,-39,.8)+star(0,39,.54),
 // VII · Winged wheel.
 at(0,8,.93,pair(wing))+at(0,9,.78,wheel)+star(0,-35,1.02)+path('M-25-20Q0-35 25-20'),
 // VIII · Lion and the infinity sign.
 at(0,-38,.68,infinity)+pair(path('M0-21Q-44-29-44 12L-36 6-33 29-25 21Q-19 39 0 46',hatch)+
  path('M0-18Q-10-16-19-19L-30-24Q-35-15-26-8L-21 14-8 23 0 31',ink)+
  gilt('M-24-6-6 0-5 7-13 0ZM-16 2Q-8 10-7 3ZM-7 7-18 13-7 10Z')+
  path('M-6 6-4 13M0 17Q-3 25-11 19M-12 16-23 17M-8 24 0 33')+
  path('M-30-11Q-44 0-31 20M-23 18-15 32'))+
 gilt('M-6 12H6L0 18Z')+mount(0,-10,1.1),
 // IX · Lantern of the solitary traveller.
 circle(7,0,-42)+path('M-29-17 0-35 29-17ZM-28-16H28L19 23H-19ZM-21 25H21L9 33H-9Z',hatch)+
 path('M-17-13H17L12 20H-12Z',ink)+path('M-28-22H28M-17 30H17M-13 34H13M0 35V42')+
 at(0,3,.26,windRose)+star(0,43,.57)+pair(path('M-27-5-36-9M-26 2-40 3M-24 9-36 16')),
 // X · Wheel with a twelve-station outer dial.
 circle(50)+radial(12,mount(0,-46,.5))+at(0,0,1.02,wheel),
 // XI · A sword supports the balance.
 at(0,3,1,turn(180,blade))+pair(path('M-46-20H0Q-9-9-25-16L-43 10H-8L-25-16M-25-14V10')+
  path('M-43 10Q-25 34-8 10Z',hatch)+bead(-25,-17,2.6))+mount(0,-19,1.09),
 // XII · One foot suspended beneath a living branch.
 path('M-35-38H35V-34H-35ZM-8-34V-25',hatch)+pair(at(-28,-37,.75,turn(-39,plume)))+
 circle(17,0,28,hatch)+circle(13,0,28,ink)+circle(7,0,26,metal)+
 path('M-11-26H-6L-1-16 13-20 18-15-1 4-1 15H-12L-19 0-9-6-1-6ZM-1-6 9-15 0-10',hatch)+
 path('M-2-7H9L20 4 9 14 4 20H-7L-14 4-9-7Z',jewel)+star(0,5,1.02)+path('M-6 16H7'),
 // XIII · An hourglass; a rose grows through the falling sand.
 path('M-24-34H24C24-4 4-9 4 0S24 4 24 34H-24C-24 4-4 9-4 0S-24-4-24-34Z',hatch)+
 path('M-28-38H28V-34H-28ZM-28 34H28V38H-28Z',metal)+gilt('M-16-20H16L0-5ZM-20 31 0 15 20 31Z')+
 pair(at(-33,22,.9,turn(-10,sprig)))+at(0,0,.61,flower),
 // XIV · Two cups, one current.
 at(-23,-13,.65,turn(48,chalice))+at(16,21,.71,chalice)+
 path('M-14-29C5-20-8 9 15 11M-8-32Q6-22 3-9T14 6M-3-35Q6-28 7-17Q7 1 20 8')+star(27,-22,.99)+star(-20,16,.7),
 // XV · Horns, chains and an inverted pentacle.
 pair(path('M-10-20Q-29-20-36-38Q-49-10-20 4Q-32-6-28-15L-18-11Z',hatch)+
  path('M-14 13Q-17 35-33 24Q-42 17-37 10')+bead(-36,11,3))+
 at(0,-4,.71,turn(180,coin))+path('M-9 25Q-14 34 0 45Q14 34 9 25L0 34Z',metal),
 // XVI · Lightning, shattered crown, masonry.
 path('M-18 36-12-9H12L18 36ZM-17-9V-21H-10V-16H-4V-21H4V-16H10V-21H17V-9Z',hatch)+
 path('M-13 0H12M-14 11H14M-16 25H16M-38 39-18 32-12 39 4 34 21 37 34 32')+
 path('M-6 34V20Q0 9 6 20V34ZM-4 7V1Q0-5 4 1V7Z',ink)+
 path('M23-48-12-19 2-21-7-3 21-30 7-28Z',metal)+at(-21,-30,.32,turn(-29,diadem))+
 pair(star(-28,4,.59)+mount(-33,-10,.53)+mount(-25,21,.57)),
 // XVII · An eight-pointed star and seven lesser lights.
 radial(7,star(0,-46,.64))+at(0,0,.84,turn(12,windRose)),
 // XVIII · The moon, three drops of dew.
 crescent+star(30,-19,1.12)+star(19,-31,.47)+
 repeat(3,i=>mount(17+i*8,27-i*3,.48)),
 // XIX · Solar intaglio.
 radial(12,path('M-3-27 0-51 3-27Z',metal)+turn(15,path('M-3-28Q7-34 0-43Q11-34 2-27Z',hatch)))+
 circle(27,0,0,ink)+circle(24)+pair(path('M-19-5Q-9-13-4-5M-17-2Q-10 2-5-2Q-13-7-17-2ZM-9 12Q-5 17 0 14')+
 bead(-11,-2,1.55)+gilt('M-20 0Q-21 12-11 16ZM-18-10Q-12-15-6-10Z'))+
 path('M0-4-3 6 3 6M-6 11Q0 9 6 11M-4 11Q0 15 4 11')+star(0,-15,.57),
 // XX · Trumpet, banner and rising light.
 turn(-22,at(-2,-10,.88,horn)+path('M-10-4H21V32L6 24-10 32Z',hatch)+
  gilt('M3 1H9V9H16V14H9V23H3V14H-5V9H3Z'))+
 at(0,-29,.6,pair(wing))+star(0,40,.78)+star(-34,23,.66),
 // XXI · Armillary sphere inside laurel branches.
 pair(at(-5,44,1.23,turn(-38,sprig))+at(-36,16,1,turn(-3,sprig))+at(-38,-11,.89,turn(29,sprig)))+
 turn(21,circle(31,0,0,hatch)+path('M0-31Q-36 0 0 31Q36 0 0-31ZM-31 0H31M-25-18Q0-10 25-18M-25 18Q0 10 25 18M0-39V39')+
  path('M-41 0Q-29-14 32-7Q60-3 22 6Q-37 14-41 0Z',ink)+path('M-35 1Q-8 5 37-3')+bead(0,-39,2.2)+bead(0,39,2.2))+
 star(0,-47,.62)+star(0,46,.64)
]

const pairAt=y=>[[-23,y],[23,y]]
const pipGroups=[
 [1,[[0,0]]],
 [.48,[[0,-25],[0,25]]],
 [.44,[[0,-26],...pairAt(17)]],
 [.42,[...pairAt(-22),...pairAt(22)]],
 [.36,[[-27,-27],[27,-27],[0,0],[-27,27],[27,27]]],
 [.327,[-33,0,33].flatMap(pairAt)],
 [.275,[-33,0,33].flatMap(pairAt).concat([[0,-17]])],
 [.275,[-33,0,33].flatMap(pairAt).concat([[0,-17],[0,17]])],
 [.27,[-29,0,29].flatMap(y=>[[-29,y],[0,y],[29,y]])],
 [.245,[-39,-13,13,39].flatMap(pairAt).concat([[0,-26],[0,26]])]
]
function minor(card){
 const suit=card.suit,r=card.index
 const use='<use href="#@die"/>'
 // Optical correction for the long swords and compact coins.
 const correction=[1.1,1.12,1,1.32][suit]
 const die='<defs><g id="@die">'+suits[suit]+'</g></defs>'
 if(r<10){
  const [scale,positions]=pipGroups[r]
  return die+etch(positions.map(([x,y])=>at(x,y,scale*correction,use)).join(''),1.2/Math.sqrt(scale))
 }
 const heraldry=[feather,helm,diadem,monarchy][r-10]
 return die+etch(at(0,-28,r===12 ? .71 : .56,heraldry)+
   pair(at(-30,36,.73,turn(-21,sprig)))+at(0,20,.64*correction,use),1.55)
}
function paint(palette){
 const [enamel,glow]=[
   ['#343037','#887147'],['#42231d','#b9643b'],['#152f36','#57a5ab'],
   ['#232e43','#7d92be'],['#15332c','#6e9f7b']
 ][palette]
 return '<defs><linearGradient id="@foil" gradientUnits="userSpaceOnUse" x1="-59" x2="50" y1="-56" y2="47" spreadMethod="reflect">'+
  '<stop stop-color="#ad7138"/><stop offset=".18" stop-color="#ffdf90"/><stop offset=".33" stop-color="#ffeec0"/>'+
  '<stop offset=".51" stop-color="#bf8b49"/><stop offset=".71" stop-color="#f8d38a"/><stop offset=".83" stop-color="#fff1ba"/>'+
  '<stop offset="1" stop-color="#be8344"/></linearGradient>'+
  '<radialGradient id="@sky" cx=".47" cy=".42" r=".6"><stop stop-color="'+enamel+'"/><stop offset=".7" stop-color="#0e0d0d"/><stop offset="1" stop-color="#050506"/></radialGradient>'+
  '<radialGradient id="@glass" cx=".32" cy=".2" r=".81"><stop stop-color="'+glow+'"/><stop offset=".46" stop-color="'+enamel+'"/><stop offset="1" stop-color="#070808"/></radialGradient>'+
  '<pattern id="@hatch" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="'+ink+'" stroke="none"/>'+
  '<path d="M-1 1L1-1M0 3L3 0M2 4L4 2" fill="none" stroke="#f9ce83" stroke-width=".67"/></pattern>'+
  '<clipPath id="@coast"><path d="M-67 52V75Q-59 114 0 123Q59 114 67 75V52Z"/></clipPath></defs>'
}
function graphic(index=-1,rev=false,closeup=false){
 const card=cards[index], palette=card?card.suit+1:5
 if(!card)return '<svg class="tr-plate tr-pal5'+(rev?' tr-invert':'')+'" viewBox="-46 -81 92 162" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">'+etch(framing,.45)+etch(backArt,.65)+'</g></svg>'
 const legend='<text x="0" y="-99" fill="'+metal+'" stroke="none" text-anchor="middle" font-family="Cormorant, Georgia, serif" font-size="23" font-weight="500" letter-spacing="1">'+card.rank+'</text>'
 const art=card.suit<0?etch(trumps[index],1.24):minor(card)
 const face=paint(palette)+'<rect x="-92" y="-162" width="184" height="324" fill="url(#@sky)"/>'+
  '<g fill="none" stroke="'+metal+'" stroke-width="1" stroke-linejoin="round" stroke-linecap="round">'+
  vignette+legend+dial+landscape+art+'</g>'
 const prefix=(closeup?'gxCloseup':'gxTarot')+index+'-'
 return '<svg xmlns="http://www.w3.org/2000/svg" class="tr-plate tr-pal'+palette+' tr-face'+(rev?' tr-invert':'')+'" translate="no" viewBox="-92 -162 184 324" aria-hidden="true">'+face.replaceAll('@',prefix)+'</svg>'
}
const back='<i class="tr-plate tr-gilt" aria-hidden="true"></i>', positions=['当下','阻碍','下一步']
const button=(act,text,css='btn')=>btn('tarot-'+act,text,'',css)
const explain=()=>button('help','牌阵说明','btn sm')
let state
function shuffle(count,allowReverse){
 // Rejection sampling discards the incomplete final range before taking modulo.
 let bytes=new Uint8Array(256), at=bytes.length
 function random(n){
  let x
  do{if(at===bytes.length){crypto.getRandomValues(bytes);at=0} x=bytes[at++]}while(x>=256-256%n)
  return x%n
 }
 const deck=Array.from({length:count},(_,id)=>({id,rev:allowReverse&&random(2)===1}))
 for(let i=count-1;i>0;i--){
   const j=random(i+1),tmp=deck[i];deck[i]=deck[j];deck[j]=tmp
 }
 return deck
}
// The spread and the art respond to the same native radio controls.
const phaseFrieze='<svg class="tr-moons" viewBox="0 0 150 16" width="150" height="16" fill="currentColor" aria-hidden="true">'+
 '<path d="M0 8l35-.4V8.4zM150 8l-35-.4V8.4zM38 8l2-2 2 2-2 2zm70 0 2-2 2 2-2 2z"/>'+
 '<path d="M54 4a4.4 4.4 0 1 0 0 8 5.6 5.6 0 0 1 0-8M96 4a4.4 4.4 0 1 1 0 8 5.6 5.6 0 0 0 0-8M64 3a5 5 0 1 0 0 10zm22 0a5 5 0 1 1 0 10z"/>'+
 '<circle cx="75" cy="8" r="5.75"/></svg>'
const spreadSample=n=>'<svg class="tr-sample" width="42" height="34" viewBox="0 0 44 36" fill="none" stroke="currentColor" stroke-width=".95" aria-hidden="true">'+
 (n===3?'<path d="M12 9l-9 4 7 20 10-4m12-20 9 4-7 20-10-4M6 15l5-2m22 0 5 2"/>':'')+
 '<rect x="14" y="3" width="16" height="26" rx="1.2"/><path stroke="none" fill="currentColor" d="M22 8l1 7 5 1-5 1-1 7-1-7-5-1 5-1z"/></svg>'
function tarotHome(draft){
 current=null
 state=null
 const spread=(n,t,help)=>'<label><input type="radio" name="trNum" value="'+n+'" '+(n===(draft?.count??3)?'checked':'')+'><span>'+spreadSample(n)+'<strong>'+t+'</strong><small>'+help+'</small></span></label>'
 app.innerHTML='<div class="page tr-page tr-opening"><section class="tr-start">'+
 '<div class="tr-title"><div>'+phaseFrieze+'<h1>塔罗牌</h1></div>'+explain()+'</div>'+
 '<button type="button" class="tr-land" data-act="tarot-shuffle" aria-label="轻触牌组洗牌">'+
 '<span class="tr-orbit" aria-hidden="true">'+repeat(3,i=>'<span class="tr-leaf">'+back+'</span>')+'</span></button>'+
 '<div class="tr-controls">'+
 '<label class="tr-inquiry">占问事项<small>选填</small><textarea id="trAsk" rows="1" maxlength="160" placeholder="此刻，你想问什么？">'+esc(draft?.question||'')+'</textarea></label>'+
 '<fieldset><legend>选择牌阵</legend>'+spread(1,'单张指引','一个焦点')+spread(3,'三张牌阵','当下 · 阻碍 · 下一步')+'</fieldset>'+
 '<label class="tr-rev"><input type="checkbox" id="trRev" '+(draft?.reverse===false?'':'checked')+'><span>使用逆位</span><small>每张牌随机正逆</small></label>'+
 button('shuffle','洗牌并选牌','btn primary')+'</div></section>'+
 '<div class="tr-credit"><span>大阿尔卡那 22 张　·　小阿尔卡那 56 张</span><p>牌意提供象征性的思考线索，无法预言结果。占问内容仅在点击保存后留在本机。</p></div></div>'
 const land=$('.tr-land'),ask=$('#trAsk')
 $('.tr-title button')?.setAttribute?.('aria-label','牌阵说明')
 if(ask?.style)ask.oninput=()=>{
   ask.style.height='auto';ask.style.height=Math.min(130,ask.scrollHeight+1)+'px'
 }
 if(ask?.oninput&&draft?.question)ask.oninput()
 if(land?.style&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
  land.onpointermove=e=>{
   if(e.pointerType==='touch')return
   const r=land.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
   land.style.setProperty('--tx',((.5-y)*12)+'deg')
   land.style.setProperty('--ty',((x-.5)*17)+'deg')
   land.style.setProperty('--glint',(x*170-55)+'%')
  }
  land.onpointerleave=()=>{land.style.cssText=''}
 }
}
function spreadPage(deal=false){
 const s=state, full=s.selected.length===s.count
 const slots=s.count===1?['此刻的焦点']:positions
 const slotText=slots.map((label,i)=>s.selected[i]===undefined?'<span class="'+(i===s.selected.length?'next-slot':'')+'">'+label+'</span>':button('pick'+s.selected[i],label+' ×','tr-remove')).join('')
 const step=full?'已选好 '+s.count+' 张牌':!s.selected.length?'已洗牌，请选择'+slots[0]+'牌':'请选择'+slots[s.selected.length]+'牌'
 const picked=j=>s.selected.indexOf(s.set*6+j)
 const desc=(n,pick)=>'第 '+(n+1)+' 张'+(pick<0?'':'，已选为'+slots[pick]+'，点按取消')
 const faceMark=i=>i<0?'':slots[i]
 // Keep the other cards in place while a chosen card rises out of the deck.
 const row=$('.tr-grid')
 if(!deal&&row?.children?.length===6){
  $('.tr-slots').innerHTML=slotText
  $('#trStep').textContent=step
  Array.from(row.children).forEach((b,j)=>{
    const i=picked(j)
    b.setAttribute('aria-pressed',String(i>=0))
    b.setAttribute('aria-label',desc(s.set*6+j,i))
    b.disabled=full&&i<0
    b.lastElementChild.textContent=faceMark(i)
  })
  $('[data-act="tarot-flip"]').disabled=!full
  $('.tr-bottom [role="status"]').textContent='已选 '+s.selected.length+' / '+s.count
  return
 }
 app.innerHTML='<div class="page tr-page tr-draw">'+
 '<div class="tr-bar">'+button('new','修改牌阵','btn sm')+'<h1>'+(s.count===1?'单张指引':'三张牌阵')+'</h1>'+explain()+'</div>'+
 (s.question?'<p class="tr-question" translate="no">'+esc(s.question)+'</p>':'')+
 '<section class="tr-table"><h2 tabindex="-1" id="trStep" aria-live="polite">'+step+'</h2>'+
 '<div class="tr-slots">'+slotText+'</div><div class="tr-grid'+(deal?' tr-deal':'')+'">'+repeat(6,j=>{
 const n=s.set*6+j,pick=picked(j)
 return '<button type="button" data-act="tarot-pick'+n+'" class="tr-choice" aria-label="'+desc(n,pick)+'" aria-pressed="'+(pick>=0)+'" '+(full&&pick<0?'disabled':'')+' style="--turn:'+((j-2.5)*2.9)+'deg;--lift:'+([6,2,0,0,2,6][j])+'%;--order:'+j+'">'+back+'<span>'+faceMark(pick)+'</span></button>'
 })+'</div><div class="tr-nav">'+button('prev','上一组','btn sm')+'<span>第 '+(s.set+1)+' / 13 组</span>'+button('next','下一组','btn sm')+'</div></section>'+
 '<div class="tr-bottom">'+button('again','重新洗牌','link')+'<span role="status">已选 '+s.selected.length+' / '+s.count+'</span><button type="button" class="btn primary" data-act="tarot-flip" '+(full?'':'disabled')+'>翻牌解读</button></div></div>'
 const grid=$('.tr-grid')
 if(grid?.addEventListener){
  let start
  grid.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null}
  grid.ontouchcancel=()=>{start=null}
  grid.ontouchend=e=>{
   if(!start||e.touches.length)return
   const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
   start=null
   if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy))spreadTurn(dx<0?1:-1,false)
  }
 }
}
function spreadTurn(direction,focus){
 state.set=(state.set+direction+13)%13
 spreadPage(true)
 if(focus)$('[data-act="tarot-'+(direction<0?'prev':'next')+'"]').focus({preventScroll:true})
}
function openTarot(record){
 state=null
 const input=record?.input, draw=input?.draw
 if(!Array.isArray(draw)||![1,3].includes(draw.length)||draw.some(v=>!v||!Number.isInteger(v.id)||!cards[v.id]||typeof v.rev!=='boolean')||new Set(draw.map(x=>x.id)).size!==draw.length){
   tarotHome();notify('这条牌阵记录无法读取。');return
 }
 current=record
 const single=draw.length===1
 const synthesis=single?'':(()=>{
   const [now,block,step]=draw.map(x=>{
     const c=cards[x.id], i=Number(x.rev)
     return {label:c.name+(x.rev?'逆位':'正位'),key:c.meaning[i],practice:c.meaning[i+2],suit:c.suit}
   })
   const focus=[now,block,step].map(v=>v.suit).filter(n=>n>=0)
   const repeat=focus.find((n,i)=>focus.indexOf(n)<i)
   const shared=repeat===undefined?'':'其中有'+(focus.filter(n=>n===repeat).length===3?'三':'两')+'张'+groups[repeat][0]+'牌，可以把「'+groups[repeat][1]+'」作为这次复盘的重点。'
   return '<section class="panel tr-summary"><h2>把三张牌放在一起看</h2><p>'+shared+'「'+now.label+'」对应当下的线索是「'+now.key+'」。把它和阻碍位的「'+block.label+'」放在一起，想一想「'+block.key+'」在这件事里起了什么作用。若与你的经历相符，可以按「'+step.label+'」的提示，'+step.practice+'。</p></section>'
 })()
 app.innerHTML=resultTop(record.name)+'<div class="tr-results'+(single?' tr-single':'')+'">'+draw.map(({id,rev},i)=>{
   const card=cards[id], m=card.meaning, role=single?'此刻的焦点':positions[i], direction=rev?'逆位':'正位'
   const key=m[+rev]
   const context=single?'可以从这一点重新看你的问题。':[
    '回顾最近的一件事，看看这个描述与当下有几分相似。',
    rev?'留意这种卡住的感受是否正限制你的选择。':'即使是有用的特质，也值得检查是否用得太过，或正好欠缺。',
    '可把这条线索变成一次小尝试，再看现实中有哪些变化。'
   ][i]
   return '<article class="panel tr-read" style="--wait:'+i*.125+'s"><button type="button" class="tr-front" data-act="tarot-inspect'+i+'" aria-label="放大查看'+card.name+'">'+graphic(id,rev)+'</button><div><small>'+role+'　·　'+card.group+'</small><h2>'+card.name+'<span>'+direction+'</span></h2><p>'+key+'。'+context+'</p><h3>可以试试</h3><p>'+m[2+Number(rev)]+'。</p></div></article>'
 }).join('')+'</div>'+synthesis+'<div class="tr-note">'+(input.reverse?'本次使用正逆位。':'本次仅使用正位。')+'牌意是象征性解读，不代表确定的未来。'+explain()+'</div></div>'
 window.scrollTo(0,0)
}
function tarotAction(a){
 if(!a.startsWith('tarot-'))return false
 const op=a.slice(6)
 if(op==='help'){
   showModal('塔罗牌与牌阵','<div class="essay"><h3>78 张牌</h3><p>沿用韦特体系的编号，愚人为 0，力量为 VIII，正义为 XI。22 张大阿尔卡那着眼于人生课题，56 张小阿尔卡那分权杖、圣杯、宝剑、星币四组，每组含王牌至十及四张宫廷牌。</p><h3>怎样读牌</h3><p>单张聚焦问题的一面。三张按选择顺序看当下、阻碍和下一步。阻碍位也可以指一种能力用得太多或尚未发挥。逆位可读作受阻、内化或松动。</p><h3>洗牌与选牌</h3><p>浏览器使用加密随机数等概率洗牌，分组只改变查看位置。开启逆位时，每张牌分别以一半概率倒置。点已选的牌可撤销，后续牌依次前移。重新洗牌会清空已选牌。</p><p>牌序参考 '+ext('https://sacred-texts.com/book/the-pictorial-key-to-the-tarot','韦特《塔罗图解》')+'。图案、位置与解读由本站设计，供自我反思。</p></div>')
 }else if(op==='new'){
   tarotHome(state)
   window.scrollTo(0,0)
   $('input[name="trNum"]:checked').focus({preventScroll:true})
 }else if(/^inspect[0-2]$/.test(op)){
   const item=current?.input?.draw?.[Number(op.slice(-1))]
   if(item&&cards[item.id])showModal(cards[item.id].name+' · '+(item.rev?'逆位':'正位'),'<div class="tr-closeup">'+graphic(item.id,item.rev,true)+'</div>')
 }
 else if(op==='shuffle'||op==='again'){
   try{
     const s=op==='again'?state:{count:Number($('input[name="trNum"]:checked').value),question:$('#trAsk').value.trim(),reverse:$('#trRev').checked}
     state={...s,selected:[],set:0,deck:shuffle(78,s.reverse)}
     spreadPage(true);window.scrollTo(0,0);$('#trStep').focus({preventScroll:true})
   }catch(e){notify('未能洗牌，请使用支持安全随机数的浏览器。')}
 }else if(state){
   const s=state
   if(op==='prev'||op==='next'){
    spreadTurn(op==='prev'?-1:1,true)
   }else if(/^pick\d+$/.test(op)){
    const n=Number(op.slice(4)), i=s.selected.indexOf(n)
    if(i>=0)s.selected.splice(i,1)
    else if(s.selected.length<s.count&&n>=s.set*6&&n<s.set*6+6)s.selected.push(n)
    spreadPage()
    const focus=s.selected.length===s.count?$('[data-act="tarot-flip"]'):$('.tr-choice[data-act="'+a+'"]')||$('.tr-choice')
    focus.focus({preventScroll:true})
    const bounds=focus.getBoundingClientRect?.()
    if(bounds&&(bounds.bottom>window.innerHeight||bounds.top<0))focus.scrollIntoView({block:'nearest'})
   }else if(op==='flip'&&s.selected.length===s.count){
    const draw=s.selected.map(n=>s.deck[n])
    const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
    openTarot({id,type:'tarot',input:{draw,reverse:s.reverse,question:s.question},name:s.count===1?'单张指引 · '+cards[draw[0].id].name:'三张牌阵',desc:s.question||draw.map(v=>cards[v.id].name+' · '+(v.rev?'逆位':'正位')).join('　')})
   }
 }
 return true
}
Object.assign(globalThis,{tarotHome,tarotAction,openTarot})
})()
