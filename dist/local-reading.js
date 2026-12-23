// Offline, deterministic matching of two symbolic readings. No remote calls,
// birth inputs, persisted state, inference about outcomes or accuracy score.
(() => {
  'use strict';

  // Each entry is a short dictionary of related Chinese expressions.
  // Score agreement only on concrete themes in the two readings. Geometric
  // terms such as 六合, which mean different things here, are never matched.
  const dictionary = [
    /独立|自己|自主|个人选择|决定权|做主|拒绝|独处|空间|自由/g,
    /协作|分工|共同|同伴|商议|协调|商量|合作|公平|平等|协商|一起|双方/g,
    /管理|授权|职责|责任|标准|规则|分担|限制|验收|边界|限度/g,
    /压力|临时|应急|突发|临场|决断|果断|摩擦|冲突|调整|选择/g,
    /倾听|沟通|传授|讲给|意见|表达|交流|听见|信息|发言|理解|对话|说出/g,
    /支持|学习|研究|反馈|深造|改善|经验|指导|修正|流程|打磨|检验/g,
    /积累|创作|稳定|产出|持续|交付|成果|贡献|展示|技能|专业|能力|手艺/g,
    /机会|新方法|试做|新体验|项目|尝试|开展|启动|拓展|探索|试验|陌生|临时/g,
    /期待|理想|偏好|信任|照顾|安心|情绪|安稳|亲近|安全感|关心|在意|陪伴/g,
    /时间|节奏|计划|日常|安排|期限|长期|持续|兑现|承诺|约定|变动|习惯/g,
    /开支|收入|定价|报酬|取舍|回报|回款|资源|成本|投入|支出|归属|使用权/g
  ];
  const ids = {
    career:[['B1','B2','B3'],['W1','W2','W3']],
    money:[['B4','B5'],['W4','W5','W6']],
    love:[['B6','B7'],['W7','W8','W9','W12']],
    year:[['B9','B10','B11'],['W10','W11']]
  };
  const n = (text,re) => (text.match(re)||[]).length;
  const vector = (row,summary) => dictionary.map(re =>
    Math.min(2,n(summary,re))*2 + Math.min(2,n(row.reading,re)) + .35*Math.min(2,n(row.check||'',re)));
  const dot = (a,b) => a.reduce((sum,v,i)=>sum+v*b[i],0);
  const similarity = (a,b) => dot(a,b)/(Math.sqrt(dot(a,a)*dot(b,b))||1);
  const get = (text,re) => text.match(re)?.[1]||'';
  const stars='(太阳|月亮|水星|金星|火星|木星|土星|天王星|海王星|冥王星|上升|天顶)';
  const natal = new RegExp('^'+stars+'.+?与'+stars+'.+?形成(合相|六合|刑相|拱相|对冲)');
  const transit = new RegExp('^(\\d+年\\d+月15日)行运(木星|土星).+?与本命'+stars+'.+?形成(合相|六合|刑相|拱相|对冲)');
  const focus = {
    比肩:'独立判断和同伴分工', 劫财:'共用资源时的边界', 正印:'学习和获取支持', 偏印:'独立研究和验证想法',
    正官:'分清责任和兑现承诺', 七杀:'压力下的临场决断', 食神:'稳定产出和磨炼手艺', 伤官:'提出异议和改善流程',
    正财:'持续交付和固定回报', 偏财:'临时项目和资源调度'
  };
  const need={
    比肩:'各自做主，也能平等发言',劫财:'分享时间，也能商量使用边界',正官:'兑现小承诺，及时告知变化',
    七杀:'欣赏对方的果断，也能保留拒绝的余地',正印:'疲惫时能被倾听和照顾',偏印:'在亲近之外保留独处时间',
    食神:'在吃饭、散步等日常小事里感到亲近',伤官:'能把感受说完，也有机会听对方说',
    正财:'日常分工有人落实，小承诺能兑现',偏财:'能一起尝鲜，也可以谢绝临时邀约'
  };
  function eastSummary({id,fact:f,reading:r}){
    switch (id) {
      case 'B1':{
        const g=get(f,/对应(..)/);
        if(focus[g])return '月令本气对应'+g+'，可用'+focus[g]+'来观察岗位要求。';
        break;
      }
      case 'B2':{
        const formal=f.includes('正官见于'), urgent=f.includes('七杀见于');
        if(!formal&&!urgent)return '八字干支中未见官杀，关于职责与压力的线索有限，宜直接看岗位要求。';
        const source=r.includes('仅见于藏干')?'只见于藏干':'见于天干';
        return (formal&&urgent?'官杀同见':formal?'正官'+source:'七杀'+source)+'，可留意'+
          (formal&&urgent?'例行职责和临时任务怎样争用时间':formal?'授权范围是否清楚':'突发任务是否挤占准备时间')+'。';
      }
      case 'B3':{
        const a=get(r,/从(正印|偏印)看/)||get(f,/(正印|偏印)见于/);
        const b=get(r,/从(食神|伤官)看/)||get(f,/(食神|伤官)见于/);
        if(a&&b)return a+'与'+b+'同见，可以看看'+focus[a]+'怎样帮助你'+focus[b]+'。';
        if(a)return '原局见'+a+'、未见食伤，可观察准备和学习占用了多少展示作品的时间。';
        if(b)return '原局见'+b+'、未见印星，可检查持续交付之余是否留有学习的时间。';
        return '四柱未见印星和食伤，从这里难分学习与表达的侧重，可回看实际任务。';
      }
      case 'B4':{
        const fixed=f.includes('正财见于'), temp=f.includes('偏财见于');
        return fixed&&temp?'正财、偏财都可见，可分别核对长期任务和单次项目的实际回报。':
          fixed?'四柱财星只见正财，可留意长期任务增加时，回报有没有一起调整。':
          temp?'四柱财星只见偏财，可检查临时项目占用多少时间、能否重复开展。':
          '天干和藏干未见财星，无法据此判断收入，可先从交付和回款约定查起。';
      }
      case 'B5':{
        const m=f.match(/食伤共(\d+)处，财星(\d+)处，比劫(\d+)处/);
        if(m)return '食伤见于'+m[1]+'处，财星见于'+m[2]+'处，'+(+m[3]?'比劫见于'+m[3]+'处':'未见比劫')+'。可查'+
          (+m[3]?'合作成果怎样分配':'沟通和收尾是否计入工时')+'，数量不代表收入。';
        break;
      }
      case 'B6':{
        const g=get(f,/（(..)）/);
        if(need[g])return f.slice(0,3)+'本气为'+g+'。在两个人的相处中，你是否也希望'+need[g]+'？';
        break;
      }
      case 'B7':{
        if(f.includes('未见直接'))return '日支与其余三支未见六合、六冲或同支，这些关系难以说明相处偏好。';
        if(f.includes('六合') && f.includes('六冲'))return f.slice(0,3)+'既有六合也有六冲，可观察靠近彼此和留出私人空间之间的拉扯。';
        const issue=get(r,/可观察(.+?)是否/);
        const relation=f.split('，')[1].replace(/。$/,'');
        if(issue)return f.slice(0,3)+relation+'，可留意'+issue+'是否相合。';
        return f.slice(0,3)+relation+'，可观察'+(f.includes('六合')?'维持默契时是否隐藏了真实偏好':'哪些相处习惯在不同场合反复出现')+'。';
      }
      case 'B9':{
        const m=f.match(/流年干(..)为(..)/);
        if(m&&focus[m[2]])return '流年干'+m[1]+'对应'+m[2]+'，可以把'+focus[m[2]]+'列为全年观察重点。';
        break;
      }
      case 'B10':{
        const rel=f.split('。')[0].split('，').slice(1);
        const clash=rel.find(x=>x.endsWith('六冲')&&!x.startsWith('未见'));
        const meet=rel.find(x=>x.endsWith('六合'));
        const repeat=rel.find(x=>x.endsWith('同支')&&!x.startsWith('未见'));
        if(clash)return f.slice(0,4)+clash+'，可留意'+(get(r,/留意(.+?)如何协调/)||'原有分工与新安排')+'的协调。';
        if(meet)return f.slice(0,4)+meet+'，可回看哪些合作安排需要重新确认。';
        if(repeat)return f.slice(0,4)+repeat+'，可回顾相似处境下试过的办法。';
        if(!f.includes('未见五合'))return f.split('。')[1]+'，可检查旧约定是否需要更新。';
        return f.slice(0,4)+'与原局未见直接六合、六冲或同支，合作的变化仍要从实际交往中找。';
      }
      case 'B11':{
        const all=Array.from(f.matchAll(/(..)运（运干(..)）/g)), last=all[all.length-1];
        if(last&&focus[last[2]])return (f.includes('交运')?'交运后进入':'本年处于')+last[1]+'运，运干为'+last[2]+'，可长期观察'+focus[last[2]]+'。';
      }
    }
  }
  function westSummary({id,fact:f,reading:r}){
    if(id==='W1'){
      const goal=get(r,/记住你能([^。]+)/);
      if(goal)return f.split(' ')[0]+'则让人思考，是否想凭“'+goal+'”赢得认可。';
    }
    if(['W2','W4','W5','W7'].includes(id)){
      const style=get(r,/倾向于([^。]+)/);
      const who=get(f,/，宫主(.+?) /);
      const subject={W2:'安排工作',W4:'为个人技能定价',W5:'商量共同开支',W7:'分配日常任务'}[id];
      if(style&&who)return f.slice(0,3)+'宫主'+who.slice(0,-3)+'在'+who.slice(-3)+'，'+subject+'时或许习惯'+style+'。';
    }
    if(id==='W8'){
      const gesture=get(r,/通过(.+?)来表达在意/);
      if(gesture)return '金星在'+get(f,/金星(.+?座)/)+'，表达在意的方式可能是'+gesture+'。';
    }
    if(['W3','W6','W9','W12'].includes(id)){
      const m=f.match(natal), concern=get(r,/，(.+?)？/);
      if(m&&concern)return m[1]+'与'+m[2]+'形成'+m[3]+'。不妨想想，'+concern+'？';
    }
    if(['W10','W11'].includes(id)){
      const m=f.match(transit), issue=get(r,/围绕(.+?)，/);
      if(m&&issue)return m[1]+'的抽样中，行运'+m[2]+'与本命'+m[3]+'形成'+m[4]+'，可关注'+issue+'。';
      const placement=f.match(/^(\d+年\d+月15日)行运(木星|土星).+?落本命(第\d+宫)/);
      if(placement)return placement[1]+'抽样，'+placement[2]+'落本命'+placement[3]+'，可观察'+get(r,/可以在(.+?)方面/)+'。';
    }
  }

  // The bridge explains how to compare the two specific lenses. Associations
  // here are hand written. Neither a close match nor a contrast predicts events.
  const bridges={
    B1W1:['岗位要求与职业名片','日常最费心的工作和你希望别人记住的本领，可能落在不同地方。两者的距离值得单独量一量。','列出本周最费时的三项任务，请同事写下你最突出的本领，看看有几项重合。'],
    B1W2:['工作方式适合岗位吗','前一条谈环境看重什么，后一条谈你可能怎样做事。观察这种做法在哪类任务中有帮助，又在哪类任务里受限。','选两件难度相近的工作，一件按惯用方式做，另一件换个顺序，比较完成时间和返工次数。'],
    B1W3:['岗位期待下的取舍','一边是外部要求，一边是自己同时在意的两件事。工作忙起来时，哪一项最先被搁置，可能更能反映你的取舍。','记下最近两次赶工时保留和放弃的步骤，检查它们是否真的影响了验收。'],
    B2W1:['承担责任后，谁看到了成果','被委以责任和被认可有时相隔很远。看看处理紧急事务时表现出的能力，有没有进入别人对你工作的评价。','对照上次任务分工表和事后反馈，圈出承担了责任却没人提起的两件事。'],
    B2W2:['权限与执行习惯','两条线索分别指向谁能拍板、日常怎样推进。若惯用方式在临时任务中受阻，可先查权限与期限。','下次接到临时任务时先确认谁拍板，记录等候答复用了多久，和上次作比较。'],
    B2W3:['压力下怎样分配精力','这里可以比较职责带来的压力与个人取舍。观察优先次序是否随交付期限、授权范围而改变。','挑一次临时工作，分别记下时间最紧和最宽松时优先处理的事项，比较实际结果。'],
    B3W1:['怎样让积累被看见','所学能否在作品里看出来，和别人能否从作品认出你的强项，是两道不同的检验。','挑一份最近的作品，把想展示的能力写下，请一位读者独立判断，再比对答案。'],
    B3W2:['从学会到交付','前者可以看知识如何转成成果，后者可以看你会用哪种方式呈现。把两者放到同一件作品里比较更有意义。','保存同一份作品修改前后的版本，让使用者指出哪一处变化最有帮助。'],
    B3W3:['学习和展示怎样兼顾','把这两种需求放进准备和交付两个阶段看看。有时准备充分仍不愿交出作品，原因可能在评价方式。','回看一件延期交付的作品，把最后三次修改分成补充知识、改善表达和回应评价，比较耗时。'],

    B4W4:['计价方式和实际回报','一个角度追问报酬从哪里来，另一个角度关心如何说明自己的贡献。报价时强调的部分是否也是最耗时的部分？','按报价范围和实际工时拆开一项任务，标出没算进报价的工作，再核对当时的沟通记录。'],
    B4W5:['个人回报与共同开支','报酬怎样产生，与共同承担的部分如何分配，需要分别谈清楚。尤其要留意收入节奏与共同约定是否匹配。','用上个月的真实记录标出进账日和共同支出日，检查哪几笔需要事前多沟通一次。'],
    B4W6:['谈报酬时在意什么','约定是否清晰和内心是否接受一项安排，未必总能同步。可以从一次条件有变的任务看自己最先关心什么。','找一份曾调整过的任务约定，写下调整前后的范围、时间和报酬，再核对当时最在意哪项。'],
    B5W4:['报酬里漏算了哪些工作','一边看实际投入如何转成回报，一边看你怎样给时间定价。容易低估的部分也许藏在正式交付之外。','连续三天单独记录沟通、准备和收尾的时间，核对最初估计覆盖了多少。'],
    B5W5:['共同成果怎样分配','可以把贡献的归属和资源的使用权放在一起看。两个人对谁出力更多和谁有权决定，也许有不同理解。','选择一个共同完成的项目，各自列出实际投入和决定权限，再核对双方记录差异。'],
    B5W6:['分配中的隐性成本','前一条关心投入和归属，后一条可用来回看协商时的取舍。两边都满意的分配也可能花了许多协调时间。','统计一次共同任务从提出方案到双方确认花了几次沟通，看看哪一步最常重复。'],

    B6W7:['亲近感与日常分工','感到被照顾和认为分工公平，是可以分开问的两件事。一方擅长提供的支持，未必正是另一方最需要的。','各自回忆一次感到被支持的时刻，再说一件希望对方分担的小事，看看答案是否相通。'],
    B6W8:['收到的爱与表达的爱','把自己需要的体验与惯用的表达方式对照看看。两者相近时，也值得听听对方实际接收到的意思。','各自写下最近一次表达在意的举动和感到被珍惜的时刻，核对是否指向同一件事。'],
    B6W9:['好感里有哪些期待','从感到亲近的条件，再看表达心意时的取舍。想被理解的时刻，自己做出的表示是否也让对方容易理解？','挑一次心意被误解的经历，分别描述当时的期待和看得见的举动，请对方补充感受。'],
    B6W12:['亲密需要怎样落实到承诺','短时间感到亲近和长期愿意兑现一件事，涉及不同的需要。可以看看一份约定是否兼顾了两边。','选一条双方都同意的小约定，试行一周后各自说出最舒服和最难做到的部分。'],
    B7W7:['各自的节奏如何协调','这些线索可以落在同一个问题上。两个人协商日常安排时，谁更常改变计划，这样的分工是否合意？','回顾最近三次改动共同计划的经过，记录谁先提议、谁作调整、双方是否有选择。'],
    B7W8:['默契要不要说出口','相处中的节奏与表达喜爱的方式可能并不一致。一方以为很贴心的安排，另一方是否也有机会说出偏好？','下次安排共同活动前各自提出两个选项，结束后比一比事前期待和真实体验。'],
    B7W9:['靠近彼此时怎样回应','一个角度看相处习惯，一个角度看表达好感时顾虑什么。可以回想哪些默契经过确认，哪些只是自己的猜测。','回看一次邀约，先写下你对对方反应的理解，再找合适的时机核实其中一项。'],
    B7W12:['相处习惯与长期约定','日常配合顺利，仍可能对将来怎样安排有不同看法。给双方保留重新讨论约定的机会，能帮助看清差别。','请彼此各举一件愿意继续和希望调整的共同安排，约好一个时间再回看。'],

    B9W10:['全年主线与新尝试','把木星象征的拓展机会放进全年的主题，可以看哪些新尝试值得记录。单次抽样无法给出机会出现的日期。','为一项新尝试先写下预期收获，两周后用可见的成果对照，并保留不符合预期的记录。'],
    B9W11:['年度重点能否长期维持','土星提示留意限制，全年主题则给出想投入的方向。可检查现有时间和责任是否容得下这份投入。','把一项全年目标换算成每周所需时间，连续记录四周，比较预计和实际能投入多少。'],
    B10W10:['变动中有什么新空间','可以比较既有安排与木星象征的新尝试。两种观察覆盖的时间长短不同，不能把抽样日当成转折日期。','选一次计划改变，列出当时新增和放弃的选项，再核实哪些变化来自真实外部条件。'],
    B10W11:['哪些旧安排需要重谈','流年关系谈怎样协调变动，土星提示区分限制和责任。把需要履行的约定与出于习惯的安排分开看。','找一件反复改期的事，统计最近三次改期原因，分开记录客观限制和个人选择。'],
    B11W10:['长线积累与阶段机会','十年一段的大运和按月抽样的行运，时间尺度不同。可以观察一次新尝试是否回应了长期关切。','回看过去两年反复投入的一件事，用最近一次尝试的结果检查原有目标是否仍然合适。'],
    B11W11:['长期方向与眼前负担','大运提供较长的观察范围，土星提示看清当下责任。一个月的抽样不足以代表整段经历。','找一项持续了一年以上的约定，对照最初计划与最近一个月的实际投入，注明变化原因。']
  };

  function prepare(rows,allowed,format){
    return allowed.flatMap(id=>{
      const row=rows.find(r=>r && r.id===id);
      if(!row||!row.fact||!row.reading)return [];
      const text=format(row);
      return text ? [{id,text,vec:vector(row,text)}] : [];
    });
  }

  globalThis.readingCandidates=function(topic,eastArray,westArray){
    if(!Object.hasOwn(ids,topic)||!Array.isArray(eastArray)||!Array.isArray(westArray))
      throw new TypeError('请选择专题并提供八字及星盘依据。');
    const [be,we]=ids[topic];
    const east=prepare(eastArray,be,eastSummary), west=prepare(westArray,we,westSummary);
    const pairs=[];
    for(const e of east)for(const w of west){
      const [title,bridge,action]=bridges[e.id+w.id];
      const body=e.text+w.text+bridge;
      // Generic "not found" observations are useful for uncertainty, but
      // prefer substantive correspondences when more than two rows exist.
      const sparse=/线索有限|难分|难以说明|未见直接/.test(e.text);
      pairs.push({e,w,score:similarity(e.vec,w.vec)-(sparse ? .13 : 0),
        reading:{title,body,action,east:e.id,west:w.id}});
    }
    // Exact search over two distinct pairs. A redundancy penalty discourages
    // two near-identical angles. Prefer one placement and one aspect to
    // discussing two separate aspects in the relationship section.
    const candidates=[],hasCycle=east.some(row=>row.id==='B11');
    for(let i=0;i<pairs.length;i++)for(let j=i+1;j<pairs.length;j++){
      const a=pairs[i],b=pairs[j];
      if(a.e===b.e||a.w===b.w)continue;
      if(hasCycle&&a.e.id!=='B11'&&b.e.id!=='B11')continue;
      if(a.w.id==='W9' && b.w.id==='W12'||a.w.id==='W12' && b.w.id==='W9')continue;
      const score=a.score+b.score-.1*(similarity(a.e.vec,b.e.vec)+similarity(a.w.vec,b.w.vec));
      candidates.push({score,lines:[a.reading,b.reading]});
    }
    if(!candidates.length)throw new RangeError('本地匹配需要两组可辨识的八字及星盘依据。');
    return candidates.sort((a,b)=>b.score-a.score).map(c=>c.lines);
  };
  globalThis.localReading=function(topic,eastArray,westArray){
    return globalThis.readingCandidates(topic,eastArray,westArray)[0];
  };
})();
