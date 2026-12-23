// 三命通会 卷二（合冲、岁运）、卷五（十神），按本站采用的子平排盘口径。
// https://zh.wikisource.org/zh-hans/三命通會/卷二
// https://zh.wikisource.org/zh-hans/三命通會/卷五
// https://zh.wikisource.org/zh-hans/三命通會_%28四庫全書本%29/卷07
// https://6tail.cn/calendar/lunar.bazi.html  起运流派二
// https://6tail.cn/calendar/lunar.shishen.html
// Traditional categories below are converted to original reflection prompts.
// Do not serialize the input form, the clock reading or library objects.
(() => {
  'use strict';
  const stems = '甲乙丙丁戊己庚辛壬癸', branches = '子丑寅卯辰巳午未申酉戌亥';
  const label = '年月日时';
  const make = (n, fact, rule, reading, check) => ({id:'B'+n,fact,rule,reading,check});
  const theme = {
    比肩:'独立判断与同伴分工', 劫财:'资源共用与竞争边界',
    正印:'系统学习与获取支持', 偏印:'独立研究与验证新方法',
    食神:'稳定产出与手艺积累', 伤官:'表达异议与改善流程',
    正财:'持续交付与固定回报', 偏财:'项目机会与资源调度',
    正官:'明确职责与履行承诺', 七杀:'限时决断与应对压力'
  };
  const task = {
    比肩:'在下次协作前分别写下自己做主和需要共同商议的事项。',
    劫财:'挑一次多人协作，核对投入、署名和成果使用权是否事先讲清。',
    正印:'选一项正在学的技能，找一位能看作品并给出具体反馈的人。',
    偏印:'让一位没参与研究的同事照着你的方法试做，记录卡住的地方。',
    食神:'连续四周保留同一类作品，比较完成时间和返工次数。',
    伤官:'提出一条不同意见时，附上一个成本有限、能撤回的替代试验。',
    正财:'翻看上次长期合作的记录，核对交付频次与实际回报是否相称。',
    偏财:'复盘一项临时合作，把接洽、交接和收尾花掉的时间也算进去。',
    正官:'约定下一项任务由谁验收，并把通过的条件写成一句话。',
    七杀:'复盘最近一次紧急任务，找出可以提前准备和必须临场决定的部分。'
  };
  const close = {
    比肩:'保留各自安排也能感到亲近，遇到分歧时可能更在意有没有平等发言的机会。',
    劫财:'共同经历容易带来亲近感，时间与物品怎么共享也值得提早商量。',
    正官:'按约定出现、提前告知变动，这类小事可能比一时的热烈更能建立信任。',
    七杀:'对方遇事果断或许很有吸引力，仍要给彼此留出犹豫与拒绝的空间。',
    正印:'在疲惫时能被照顾、被听见，可能是亲近感的重要来源，也要留意照顾是否双向。',
    偏印:'安静相处和保留独处时间可能都很重要。临时想独处时，提前说好何时再联系。',
    食神:'一起吃饭、散步或完成一件小事，可能比讨论抽象的关系目标更容易拉近距离。',
    伤官:'直接说出感受可能很重要，争取表达空间时也要留意对方有没有说完。',
    正财:'日常分工和持续兑现小承诺可能让人更安心，尤其要看容易被忽略的家务如何分担。',
    偏财:'一起尝试新体验可能很有吸引力，临时邀约能否婉拒也会影响双方的舒适感。'
  };
  const atEight = s => Date.parse(s.toYmdHms().replace(' ','T')+'+08:00');
  const fmt = s => s.getYear()+'年'+s.getMonth()+'月'+s.getDay()+'日'+s.toYmdHms().slice(11);
  const origin = ms => {
    const d = new Date(ms+28800000);
    return Solar.fromYmdHms(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),d.getUTCHours(),d.getUTCMinutes(),d.getUTCSeconds());
  };
  function yunEvidence(ms,gender,start,end,god,annual) {
    // Find actual anniversaries rather than applying a whole-calendar-year index.
    const yun=origin(ms).getLunar().getEightChar().getYun(gender==='male'?1:0,2);
    const first=yun.getStartSolar();
    const cycles=yun.getDaYun(23);
    const from=Math.max(start,ms);
    let idx=0;
    while(idx+1<cycles.length && atEight(first.nextYear(idx*10))<=from) idx++;
    const next=first.nextYear(idx*10);
    const change=atEight(next)<end;
    const name=i=>i ? cycles[i].getGanZhi()+'运（运干'+god(cycles[i].getGanZhi()[0])+'）':'尚未起运';
    const fact=change ? '流年内'+next.getYear()+'年'+next.getMonth()+'月交运，'+name(idx)+'，随后为'+name(idx+1)+'。'
      : (idx ? '此流年处于'+name(idx)+'，该步从'+first.nextYear((idx-1)*10).getYear()+'年'+first.nextYear((idx-1)*10).getMonth()+'月起。' : '此流年尚未起运，按分钟法推算首运始于'+first.getYear()+'年'+first.getMonth()+'月。');
    const rule='按年干阴阳及所选条件从月柱顺逆排运。以东八区时刻数至相应的节，三日折一年，按分钟换算，每步十年。';
    if(!idx&&!change) return make(11,fact,rule,'流年尚无首步大运可叠加。只保留本命与流年间的干支关系，避免把后来的运势提前套用。','如用于回看早年经历，可对照照护安排或学习环境的实际变化。');
    const active=god(cycles[change?idx+1:idx].getGanZhi()[0]);
    return make(11,fact,rule,(change?'交运后':'这一步')+'可留意'+theme[active]+'。'+(active===annual?'岁运天干同属'+active+'，同一课题可分长期与当年两层看。':'可观察它与当年'+theme[annual]+'之间怎样协调。'),
      change?'将交运前后各三个月分开记录，核实变化究竟来自岗位、家庭还是个人选择。':'把这项倾向与过去两年的实际变化比较，分清长期习惯和近期处境。');
  }
  globalThis.eastEvidence = function(x,year,gender='none') {
    if(!Number.isInteger(year)||year<1901||year>2099||year<Number(x.date.slice(0,4))) throw new RangeError('请选择出生年份起且介于一九〇一至二〇九九之间的流年。');
    const clock=x.solar?solarClock(x.ms,x.lon):x;
    const {pillars:p,dayMaster:dm}=East.bazi(clock.date,clock.time,x.ms,x.late);
    const L=LunarUtil, god=g=>L.SHI_SHEN[dm+g], wx=g=>L.WU_XING_GAN[g];
    const self=dm+wx(dm), day=p[2].gz[1], month=p[1];
    const data=p.flatMap((v,i)=>[
      ...(i===2?[]:[{type:v.god,where:label[i]+'干'+v.gz[0],visible:true}]),
      ...[...v.hidden].map((g,j)=>({type:v.hiddenGods[j],where:label[i]+'支'+v.gz[1]+'藏'+g,visible:false}))
    ]);
    const items=types=>data.filter(v=>types.includes(v.type)).sort((a,b)=>Number(b.visible)-Number(a.visible));
    const describe=kind=>{
      const all=items([kind]);
      if(!all.length) return kind+'未见';
      return kind+'见于'+all.slice(0,2).map(v=>v.where).join('、')+(all.length>2?'等'+all.length+'处':'');
    };
    const pair=(a,b)=>describe(a)+'，'+describe(b)+'。';
    const jobs=items(['正官','七杀']), support=items(['正印','偏印']), output=items(['食神','伤官']);
    const income=items(['正财','偏财']), peers=items(['比肩','劫财']);
    const monthGod=month.hiddenGods[0];
    const career=[
      make(1,'日主'+self+'，月支'+month.gz[1]+'本气为'+month.hidden[0]+wx(month.hidden[0])+'，对应'+monthGod+'。','月支称月令，先以本气对日主取十神，观察环境中的要求。强弱与格局还需结合全盘。',
        '从月令'+monthGod+'入手，可先考察工作中'+theme[monthGod]+'这两件事。哪一项最影响你对岗位的满意度？',task[monthGod]),
      make(2,pair('正官','七杀'),'克日主者属官杀。正官取制度与职责之象，七杀取压力与决断之象。天干显露与地支所藏分开看。',
        !jobs.length?'原局干与藏干未见官杀，可从月令'+monthGod+'观察动力来源，避免据此判断是否胜任管理。':
          (jobs[0].visible?'官杀见于天干，先看公开职责。':'官杀仅见于藏干，可从临时被委托的责任看起。')+
          (new Set(jobs.map(v=>v.type)).size>1?'例行标准与突发任务可能同时占用注意力。':jobs[0].type==='正官'?'明确的授权范围可能有助于安心执行。':'临场压力或能激发行动，也要留意突发任务是否挤占了准备时间。'),
        '把近一个月的任务分为例行职责与突发处置，比较哪类最耗时，哪类最有成就感。'),
      make(3,pair('正印','偏印')+pair('食神','伤官'),'印星生助日主，食伤由日主所生。对照两者，可借学习支持和成果表达观察工作方式。',
        support.length&&output.length?'从'+support[0].type+'看'+theme[support[0].type]+'，从'+output[0].type+'看'+theme[output[0].type]+'。可用一件具体作品检验所学。':
        support.length?'印星可见，食伤未见。可留意是否花了许多时间准备，却较少让人看到阶段成果。':
        output.length?'食伤可见，印星未见。可以检查持续输出时，是否仍有补充资料和接受指导的时间。':
        '印星和食伤在干与藏干中都未见，可借月令'+monthGod+'反查日常任务是否给学习和展示留有空间。',
        '用最近完成的一件作品追溯所需知识，补上一项反馈，再观察第二版的具体改进。')
    ];
    const target=stems.split('').find(g=>god(g)==='正财');
    const money=[
      make(4,'日主'+self+'克'+wx(target)+'。'+pair('正财','偏财'),'日主所克为财，异阴阳为正财，同阴阳为偏财。以持续报酬和弹性项目作现代类比。',
        income.length===0?'天干及藏干都未见财星。实际报酬如何形成，更值得从岗位约定、交付方式与回款条件查起。':
        new Set(income.map(v=>v.type)).size===2?'正偏财都可见，可将持续性报酬与一次性项目分开复盘，避免短期高收入遮住长期投入。':
        income[0].type==='正财'?'财星只见正财，可先看持续交付能否换来相称的回报，特别留意范围不断扩大的长期任务。':
        '财星只见偏财，可先看弹性项目的时间成本。偶然的合作机会能否重复，需要靠实际记录检验。',
        '按约定报酬、实际到账和总耗时分列最近三次任务，比较落差最大的环节。'),
      make(5,'四柱除日干外，天干与藏干中食伤共'+output.length+'处，财星'+income.length+'处，比劫'+peers.length+'处。','食伤所代表的五行生财星，比劫与日主同类。此处只统计位置，不按次数判旺衰或收入。',
        (output.length&&income.length?'食伤与财同见，可追踪哪项技能最容易变成有明确报酬的成果。':output.length?'能看到食伤线索，可检查成果交出后是否有人负责确认报酬。':'先从实际工作记录查找容易被遗漏的投入。')+
        (peers.length?'合作时也可查清共同产出的归属。':'单独完成的工作也要算上沟通和收尾。'),
        '选一次合作写清谁负责什么、何时算完成、如何确认回报，再与实际过程对照。')
    ];
    function interactions(z,skip=-1){
      const idx=branches.indexOf(z);
      const hits=kind=>p.flatMap((v,i)=>i!==skip&&v.gz[1]===kind?[label[i]+'支'+kind]:[]);
      const join=hits(L.HE_ZHI_6[idx]), clash=hits(L.CHONG[idx]), repeat=hits(z);
      const fact=[join.length&&'与'+join.join('、')+'六合',clash.length&&'与'+clash.join('、')+'六冲',repeat.length&&'与'+repeat.join('、')+'同支'].filter(Boolean).join('，');
      return {join,clash,repeat,fact:fact||'未见直接六合、六冲或同支'};
    }
    const link=interactions(day,2);
    const palace=p[2].hiddenGods[0], other=p[2].hiddenGods.slice(1);
    const love=[
      make(6,'日支'+day+'，藏干依次为'+[...p[2].hidden].map((g,i)=>g+'（'+p[2].hiddenGods[i]+'）').join('、')+'。','传统以日支为夫妻宫。取本气十神为相处线索，余下藏干可提示其他需要，不能据此断定伴侣性格。',
        '以'+palace+'为线索，'+close[palace]+(other.length?'再看看'+other[0]+'所提示的'+theme[other[0]]+'。':''),
        '回想最近一次感到被理解的时刻，向对方说出当时最有帮助的具体举动。'),
      make(7,'日支'+day+'对照其余三支，'+link.fact+'。','六合取牵连与协调，六冲取节奏变化。同支表示符号重现。这里只查这三项，不凭单项判断婚恋成败。',
        link.join.length&&link.clash.length?'日支同时有合有冲。彼此愿意靠近时，仍可能需要商量各自的时间安排与空间。':
        link.clash.length?'日支与'+link.clash[0]+'相冲，可观察'+({年:'彼此家庭的习惯',月:'工作节奏与约会安排',时:'长期计划与当下需要'})[link.clash[0][0]]+'是否存在不同步的地方。':
        link.join.length?'日支与'+link.join[0]+'相合，可留意维持默契时，有没有人把自己的真实偏好留在心里。':
        link.repeat.length?'日支与'+link.repeat[0]+'重现同一地支，可回看相似的相处习惯是否在不同情境中重复。':
        '这三项关系都不突出，可先回到日支本气'+palace+'所提示的需求，通过直接沟通了解彼此。',
        '各自写下一件希望一起做和一件希望独自完成的事，再商量一次具体安排。')
    ];
    const june=Solar.fromYmd(year,6,1).getLunar(), table=june.getJieQiTable();
    const annual=june.getYearInGanZhiExact(), a=annual[0], z=annual[1];
    const annGod=god(a), hidden=L.ZHI_HIDE_GAN[z], core=god(hidden[0]);
    const links=interactions(z), paired=L.HE_GAN_5[stems.indexOf(a)];
    const ganHits=p.flatMap((v,i)=>v.gz[0]===paired?[label[i]+'干'+paired]:[]);
    const start=atEight(table.立春), end=atEight(table.LI_CHUN);
    const yearRows=[
      make(8,annual+'流年按东八区自'+fmt(table.立春)+'起，到'+fmt(table.LI_CHUN)+'前。','用立春节气的交接时刻换流年，公历元旦与农历正月初一另有用途。起点计入，终点归入下一流年。',
        (x.ms>start?'出生当年只从出生后开始观察。':'所选公历年开头到立春之前仍属上一流年。')+'比较'+annual+'年的变化时，可把相邻两次立春当作记录分界。',
        '把跨年事项按实际发生时刻归入对应区间，跨时区记录先换算到同一时区。'),
      make(9,'日主'+self+'，流年干'+a+wx(a)+'为'+annGod+'，年支'+z+'藏'+hidden.map(g=>g+'（'+god(g)+'）').join('、')+'。','以日主分别对照流年天干和年支本气。天干取外在课题，地支本气用于补充条件。',
        '先看'+annGod+'提示的'+theme[annGod]+'。'+(core===annGod?'流年地支本气也指向同一主题，可比较计划和实际行动。':'支中本气'+core+'提示，还要兼顾'+theme[core]+'。'),
        task[annGod]),
      make(10,'流年支'+z+'对照原局，'+links.fact+'。流年干'+a+(ganHits.length?'与'+ganHits.join('、')+'五合':'与原局四干未见五合')+'。','合可提示联结，冲可提示调整，重见可提示旧课题。合不直接按化局论，冲也不能单独定吉凶。',
        (links.clash.length?'与'+links.clash[0]+'相冲，留意'+({年:'旧有家庭习惯与新安排',月:'岗位变化与原有分工',日:'亲密关系与个人安排',时:'长期计划与当前进度'})[links.clash[0][0]]+'如何协调。':
         links.repeat.length?'与'+links.repeat[0]+'同支，可翻看过去相似处境中已经试过的办法。':'把当年的重点放在'+theme[annGod]+'。')+
        (links.join.length||ganHits.length?'同时有合，可找出需要重新确认的合作约定。':'没有直接的干支相合线索，合作仍看实际意愿。'),
        '在年中回看一项持续的约定和一次临时变动，分别记录原因、沟通方式与结果。')
    ];
    if(gender==='male'||gender==='female') yearRows.push(yunEvidence(x.ms,gender,start,end,god,annGod));
    return {career,money,love,year:yearRows};
  };
})();
