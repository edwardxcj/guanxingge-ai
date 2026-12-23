// Symbolic interpretation only. Reference conventions:
// https://www.astro.com/astrowiki/en/House_Ruler
// https://www.astro.com/astrowiki/en/Essential
// https://www.astro.com/astrology/in_house2_e.htm
// https://www.astro.com/astrowiki/en/Transit
// https://www.astro.com/astrowiki/en/Aspect
// 立春 is a shared reporting boundary, not a Western zodiac ingress.
// Sampling and orb limits are application choices, not universal rules.
(() => {
  'use strict';
  const rulers='火星 金星 水星 月亮 太阳 水星 金星 火星 木星 土星 土星 木星'.split(' ');
  const style=[
    '先着手试做，再根据反馈调整','积累可重复使用的成果，耐心打磨','多方询问，在比较中找答案',
    '先确认彼此的需求与安全感','主动展示自己的贡献','先看细节，逐项修正偏差',
    '比较各方立场，找公平的分工','深入追问动机，慎重交付信任','先看长远意义，再决定是否投入',
    '把承诺拆成有期限的小目标','试验新做法，给个人选择留空间','留心气氛，用想象力理解对方'
  ];
  const vocation=[
    '从零启动一项尝试','把一项技能做成稳定的服务','将复杂信息讲给不同的人听','为身边的人提供持续支持',
    '公开呈现创意并带动伙伴','用专业判断找出流程漏洞','在各方诉求间协调出公平方案','处理隐私、信任或复杂难题',
    '把新见闻转化成可以传授的经验','制定长期计划并承担交付责任','寻找惯例之外的协作方式','让抽象感受变成他人能理解的作品'
  ];
  const venus=[
    '明确邀约、直接说出好感','稳定陪伴、分享日常的舒适感','聊新发现、互相启发','照顾小事、保留共同记忆',
    '公开欣赏对方、庆祝彼此的成就','留意细节、主动分担琐事','平等商量、一起营造舒服的气氛','在私密对话里逐步建立信任',
    '一起探索陌生事物、尊重彼此自由','认真兑现约定、共同规划长远生活','以朋友的方式交流、给对方独立空间','温柔回应情绪、分享艺术与想象'
  ];
  const themes={
    太阳:'自主选择',月亮:'情绪安定',水星:'信息沟通',金星:'价值取舍',火星:'行动意愿',
    木星:'拓展机会',土星:'责任边界',天王星:'独立探索',海王星:'理想期待',冥王星:'掌控感',
    天顶:'职业定位',上升:'自我呈现'
  };
  const aspects={0:'合相',60:'六合',90:'刑相',120:'拱相',180:'对冲'};
  const pattern={
    0:'合相让两个主题紧密相连，容易把它们当成同一件事。',
    60:'六合象征可以培养的配合，需要主动制造合作条件。',
    90:'刑相提示两种需求之间可能有摩擦，适合先排出轻重。',
    120:'拱相象征较顺手的配合，也容易忽略已有的优势。',
    180:'对冲提示两种需求可能轮流占上风，需要兼顾彼此。'
  };
  const related={
    太阳:'是否能自己做主',月亮:'内心是否安稳',水星:'双方是否把话说清楚',金星:'彼此的偏好是否一致',
    火星:'是否有足够的行动空间',木星:'能否尝试新方向',土星:'谁要为结果负责',天王星:'能否保有独立选择',
    海王星:'期待与事实能否分清',冥王星:'谁掌握决定权'
  };
  const action={
    0:'把两个需求分别写下来，看看只满足其中一项时，另一项是否真的也能满足。',
    60:'安排一次小范围尝试，记录两个目标能否互相帮助。',
    90:'回顾一次两难选择，找出卡住你的具体条件，试着只调整其中一项。',
    120:'找出一次配合顺利的经历，写下让它发生的三个条件。',
    180:'分别为两个目标写下最低要求，看看能否交替安排时间。'
  };
  const houseTitle={2:'第二宫',7:'第七宫',8:'第八宫',10:'第十宫'};
  const focus={
    2:['个人收入与可支配资源','为自己的时间和技能定价','翻看最近三笔个人收支，哪些反映了你的真实优先级，哪些只是在延续习惯？'],
    8:['共同资源与责任分担','协调共同开支和使用权','对一笔共同支出，分别写下谁决定、谁承担、情况变化时如何重新协商。'],
    7:['长期伴侣与一对一协作','商量长期关系里的分工','请彼此各举一件感到被支持的事，再比较双方对公平分工的理解。'],
    10:['职业方向与社会角色','建立职业信誉','回顾最近两次被委以重任的经历，具体是哪项能力让别人愿意交给你？']
  };
  const signIndex=lon=>Math.floor(lon/30);
  const field=h=>Astro.houses[h-1];
  const position=p=>p.name+Astro.format(p.lon)+(p.retro?'（逆行）':'')+'，落第'+p.house+'宫';
  const evidence=(i,fact,rule,reading,check)=>({id:'W'+i,fact,rule,reading,check});
  function rulerEvidence(n,h,sign,p){
    const [what,how,check]=focus[h];
    return evidence(n,
      houseTitle[h]+'为'+Astro.signs[sign]+'，宫主'+position(p)+'。',
      '整宫制按传统七曜定宫主。'+houseTitle[h]+'看'+what+'，宫主落宫提示相关场景，落座提示处理方式。',
      '在'+how+'时，你可能先想到'+field(p.house)+'。'+p.name+'在'+p.sign+'，可以观察自己是否倾向于'+style[signIndex(p.lon)]+'。',
      check);
  }
  function addAspect(n,out,candidates,context,chart,skip){
    const a=chart.aspects.find(a=>a!==skip&&(candidates.includes(a.a)||candidates.includes(a.b)));
    if(!a)return null;
    const other=candidates.includes(a.a)?a.b:a.a;
    const main=a.a===other?a.b:a.a;
    const pair=[main,other].map(name=>chart.planets.find(p=>p.name===name));
    const phrase=themes[main]+'和'+themes[other];
    const hint=({0:'会不会常被一起考虑，难以分开',60:'怎样才能更好地相互配合',90:'发生冲突时，你通常先照顾哪一边',120:'是否经常相互支持',180:'之间是否需要不断调整重心'})[a.degree];
    const placed=p=>p.name+Astro.format(p.lon)+'（第'+p.house+'宫）';
    out.push(evidence(n,placed(pair[0])+'与'+placed(pair[1])+'形成'+a.name+'，偏差'+a.orb.toFixed(2)+'°。',
      pattern[a.degree]+'按本命盘五种主要相位的实际偏差选取。',
      '谈到'+context+'，'+phrase+hint+'？涉及'+field(pair[1].house)+'时，你可能格外在意'+related[other]+'。',action[a.degree]));
    return a;
  }
  const transitFocus={
    上升:'给新认识的人留下怎样的第一印象',天顶:'未来希望靠什么工作赢得认可',
    太阳:'下一步自己最想主导哪件事',月亮:'怎样的陪伴或个人空间能让心情安定',
    水星:'重要信息是否被准确理解',金星:'哪些表达能让彼此感到被珍惜',
    火星:'是否愿意主动迈出第一步',木星:'是否还有学习和拓展经验的空间',土星:'现有承诺是否仍可持续'
  };
  const transitRule={0:'合相强调聚焦。',60:'六合提示主动配合。',90:'刑相提示处理摩擦。',120:'拱相提示借用优势。',180:'对冲提示兼顾两端。'};
  function spring(y){
    const term=Solar.fromYmd(y,2,1).getLunar().getJieQiTable()['立春'];
    return Date.parse(term.toYmdHms().replace(' ','T')+'+08:00');
  }
  function transits(year,ms,chart,house){
    const from=spring(year), end=spring(year+1);
    const targets=chart.planets.slice(0,7).concat([{name:'天顶',lon:chart.mc},{name:'上升',lon:chart.asc}]);
    const times=[];
    for(let m=1;m<=12;m++){
      const t=Date.UTC(year,m,15,4);
      // Exclude pre-birth samples and the birth day in all valid civil offsets.
      if(t>=from&&t<end&&t>ms+36*3600000)times.push(Astronomy.MakeTime(new Date(t)));
    }
    if(!times.length)throw new RangeError('流年内缺少可用的行运样本，请核对出生时间。');
    const rule='立春至次年立春，每月15日东八区正午抽样，仅取出生36小时后。';
    return ['Jupiter','Saturn'].map((key,i)=>{
      const name=i?'土星':'木星';
      const symbolism=i?'土星象征检视限制、明确责任':'木星象征扩大视野、尝试新机会';
      const check=i?'选一件长期承诺，核对可投入的时间，明确哪种情况下需要调低负担。':'挑一个可撤回的小尝试，两周后根据实际收获决定是否继续。';
      const samples=times.map(time=>({
        date:(time.date.getUTCFullYear())+'年'+(time.date.getUTCMonth()+1)+'月15日',
        lon:Astronomy.Ecliptic(Astronomy.GeoVector(key,time,true)).elon
      }));
      let best=null;
      for(const sample of samples)for(const target of targets){
        const d=Math.abs(sample.lon-target.lon);
        const sep=Math.min(d,360-d);
        for(const degree of [0,60,90,120,180]){
          const orb=Math.abs(sep-degree);
          if(orb<=2&&(!best||orb<best.orb))best={sample,target,degree,orb};
        }
      }
      if(!best){
        const s=samples[Math.floor(samples.length/2)];
        const h=house(s.lon);
        return evidence(10+i,
          s.date+'行运'+name+Astro.format(s.lon)+'，落本命第'+h+'宫。样本中未见与本命七曜、上升或天顶偏差在2°内的主要相位。',
          rule+'取可用样本的中间一项，以落宫象征生活领域。可能漏掉月内相位。',
          symbolism+'。可以在'+field(h)+'方面，观察自己是否需要'+(i?'缩减超出能力的承诺。':'为新方法留一次试用机会。'),check);
      }
      const {sample,target,degree,orb}=best;
      const topic=themes[target.name];
      const motion=({0:'这个议题可能更值得集中关注',60:'可主动找一次合作来检验想法',90:'留意计划是否与现有条件相抵触',120:'看看哪些已有优势还能再次发挥',180:'尝试同时听取自己的需要和外部反馈'})[degree];
      return evidence(10+i,
        sample.date+'行运'+name+Astro.format(sample.lon)+'与本命'+target.name+Astro.format(target.lon)+'形成'+aspects[degree]+'（'+degree+'°），偏差'+orb.toFixed(2)+'°。',
        rule+'对本命七曜、上升、天顶取偏差最小的主要相位，限2°。可能漏过月内精确时点。'+transitRule[degree],
        symbolism+'。围绕'+topic+'，'+motion+'。可以想想，'+transitFocus[target.name]+'？',check);
    });
  }
  globalThis.westEvidence=function(x,year){
    const birthYear=Number(String(x.date).slice(0,4));
    if(!Number.isInteger(year)||year<1901||year>2099||!Number.isInteger(birthYear)||year<birthYear){
      throw new RangeError('请选择出生年或以后的年份，范围为1901至2099年。');
    }
    const c=Astro.chart(x.ms,x.lat,x.lon);
    const asc=signIndex(c.asc), mc=signIndex(c.mc);
    const house=lon=>(signIndex(lon)-asc+12)%12+1;
    const sign=h=>(asc+h-1)%12;
    const lord=h=>c.planets.find(p=>p.name===rulers[sign(h)]);
    const V=c.planets.find(p=>p.key==='Venus');
    const career=[
      evidence(1,'天顶'+Astro.format(c.mc)+'，落本命第'+house(c.mc)+'宫。整宫制第十宫为'+Astro.signs[sign(10)]+'。',
        '天顶象征公众角色。整宫制以整个上升星座为第一宫，天顶可以落在第十宫以外。',
        '你或许希望别人记住你能'+vocation[mc]+'。在'+field(house(c.mc))+'方面，可以找找这种能力怎样被看见。',
        '请两位熟悉你工作的人分别描述你擅长什么，再比较他们的观察与你期待的职业形象。'),
      rulerEvidence(2,10,sign(10),lord(10))
    ];
    addAspect(3,career,[lord(10).name],'职业发展',c);
    const money=[rulerEvidence(4,2,sign(2),lord(2)),rulerEvidence(5,8,sign(8),lord(8))];
    addAspect(6,money,[lord(2).name,lord(8).name],'个人资源与共同开支',c);
    const love=[
      rulerEvidence(7,7,sign(7),lord(7)),
      evidence(8,'本命'+position(V)+'。','金星象征吸引力与表达喜爱的方式，落宫提示容易表达心意的生活场景。',
        '你可能通过'+venus[signIndex(V.lon)]+'来表达在意。涉及'+field(V.house)+'的事情，尤其可以观察彼此的偏好。',
        '各自说出一次真正感到被珍惜的经历，确认对方喜欢的表达方式是否与你相同。')
    ];
    const vAspect=addAspect(9,love,[V.name],'表达好感与亲近',c);
    if(lord(7)!==V)addAspect(12,love,[lord(7).name],'长期关系中的承诺',c,vAspect);
    return {career,money,love,year:transits(year,x.ms,c,house)};
  };
})();
