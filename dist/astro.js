// Tropical, geocentric natal chart. All public angles are degrees (east-positive).
(() => {
  'use strict';
  const signs = '白羊座 金牛座 双子座 巨蟹座 狮子座 处女座 天秤座 天蝎座 射手座 摩羯座 水瓶座 双鱼座'.split(' ');
  const glyphs = [...'♈♉♊♋♌♍♎♏♐♑♒♓'];
  const bodies = [
    ['Sun','太阳','☉'], ['Moon','月亮','☽'], ['Mercury','水星','☿'], ['Venus','金星','♀'],
    ['Mars','火星','♂'], ['Jupiter','木星','♃'], ['Saturn','土星','♄'], ['Uranus','天王星','♅'],
    ['Neptune','海王星','♆'], ['Pluto','冥王星','♇']
  ];
  const rules = [[0,8,'合相'], [60,4,'六合'], [90,6,'刑相'], [120,6,'拱相'], [180,8,'对冲']];
  const rad = Math.PI / 180;
  function norm(lon) {
    const r = lon % 360;
    return r < 0 ? (360+r) % 360 : r;
  }
  const index = lon => Math.floor(norm(lon) / 30);
  const sign = lon => signs[index(lon)];
  const signed = lon => norm(lon + 180) - 180;
  const pad = n => String(n).padStart(2,'0');
  function format(lon) {
    // Truncate within the sign, so e.g. 29°59′59″ always stays in the correct sign.
    const mins = Math.min(1799,Math.floor((norm(lon) % 30) * 60 + 1e-10));
    return sign(lon) + ' ' + pad(Math.floor(mins / 60)) + '°' + pad(mins % 60) + '′';
  }
  function angles(time, lat, lng) {
    const A = globalThis.Astronomy;
    const lst = (A.SiderealTime(time) * 15 + lng) * rad;
    const phi = lat * rad;
    const tilt = A.Rotation_ECT_EQD(time).rot;
    const cosE = tilt[1][1], sinE = tilt[1][2];
    const c = Math.cos(lst), s = Math.sin(lst);
    // Project the zenith onto the ecliptic. Its in-plane perpendicular
    // intersects the local horizon. Choose the eastern intersection.
    const x = Math.cos(phi)*c, y = Math.cos(phi)*s*cosE + Math.sin(phi)*sinE;
    const east = s*y + c*x*cosE;
    if (Math.abs(east) < 1e-12) throw new RangeError('该时刻的地平交点没有明确的东方分支，请调整时间或地点。');
    const asc = norm(Math.atan2(x,-y) / rad + (east < 0 ? 180 : 0));
    const mc = norm(Math.atan2(s,c*cosE) / rad);
    return {asc,mc};
  }
  function longitude(key, time) {
    const A = globalThis.Astronomy;
    return norm(A.Ecliptic(A.GeoVector(key,time,true)).elon);
  }
  function findAspects(planets) {
    const aspects = [];
    planets.forEach(({name:a,lon},i) => {
      for (const {name:b,lon:lon2} of planets.slice(i+1)) {
        const distance = Math.abs(signed(lon2 - lon));
        for (const [degree,maxOrb,name] of rules) {
          const orb = Math.abs(distance - degree);
          if (orb <= maxOrb) aspects.push({a,b,degree,orb,name});
        }
      }
    });
    return aspects.sort((x,y) => x.orb - y.orb);
  }
  function chart(utcMillis, latitude, longitudeEast) {
    if (!Number.isFinite(utcMillis) || Math.abs(utcMillis)>8.64e15) throw new RangeError('请输入有效的出生时间。');
    if (!Number.isFinite(latitude) || Math.abs(latitude)>=90 || !Number.isFinite(longitudeEast) || Math.abs(longitudeEast)>180) {
      throw new RangeError('纬度需在南北极之间，经度范围为 −180° 至 180°。');
    }
    const A = globalThis.Astronomy;
    const time = A.MakeTime(new Date(utcMillis));
    const {asc,mc} = angles(time,latitude,longitudeEast);
    const before = time.AddDays(-1/24), after = time.AddDays(1/24);
    const planets = bodies.map(([key,name,glyph]) => {
      const lon = longitude(key, time);
      // Centered apparent angular velocity in degrees/day. Unwrap Aries crossing.
      const speed = signed(longitude(key,after) - longitude(key,before)) * 12;
      const house = ((index(lon)-index(asc)+12)%12)+1;
      return {key,name,glyph,lon,sign:sign(lon),house,retro:speed<0,speed};
    });
    return {asc,mc,planets,aspects:findAspects(planets)};
  }

  const houses = [
    '自我形象与个人选择','收入、物品与价值取舍','日常交流、学习与出行','家庭、居住与归属',
    '兴趣、恋爱与创作','工作习惯与日常分工','伴侣与一对一合作','共同资源与信任',
    '远行、深造与信念','职业方向与公众角色','朋友、社群与长期愿景','独处、休息与幕后工作'
  ];
  // Original symbolic prompts, not predictions or psychological assessments.
  const prompts = {
    Sun: [
      '亲手发起一件事，往往比照着现成方案做更有成就感。最近最想迈出的第一步是什么？',
      '把心力放进一件可以长期打磨的事，或许更能看见自己的价值。什么值得你反复练习？',
      '把新发现讲给别人听，也是一种自我表达。想一想，最近哪次谈话改变了你的看法？',
      '照料身边的人或营造归属感，可能让你感到自己有所贡献。也给自己的需要留些位置。',
      '创作和分享常能带来成就感。如果没有掌声，你仍想完成什么作品？',
      '从一处具体的改善中，就能看见自己的能力。可以提前定好标准，知道什么时候已经做得够好。',
      '在人与人之间找到公平的安排，往往让你有成就感。达成共识时，也留意你自己的立场。',
      '追到问题深处，可能比迅速得到答案更有吸引力。什么值得花时间建立信任、深入了解？',
      '陌生的地方和不同的观点，可能让你重新看见人生方向。试着把一个信念放到实践里检验。',
      '承担责任、逐步完成目标，可能是认识自己的一条路。怎样衡量那些暂时看不到的进步？',
      '提出不同的做法，有时正是参与集体的方式。哪条惯例值得重新讨论？',
      '想象力和共情常是表达自己的途径。可以试着用文字、音乐或图像，给感受一个具体的形状。'
    ],
    Moon: [
      '情绪上来时，短暂走动或直接说出当下需要，或许比继续猜测更能让心情平复。',
      '熟悉的味道、触感和作息可能带来安定。留意一天里哪个小习惯最让人放松。',
      '感受有时要说出来才会清楚。给自己几分钟，写下心情，再区分事实与猜想。',
      '安全感可能来自熟悉的环境和稳定的回应。想被陪伴时，可以直接说出希望对方怎样做。',
      '得到真诚的回应，往往比笼统的夸奖更能安抚心情。哪一次被人看见让你记到现在？',
      '把杂乱的事情归好类，可能让心情安定些。也可以允许尚未解决的问题暂时存在。',
      '关系中的气氛容易牵动情绪。想要和解时，先辨认哪些感受属于自己。',
      '比起立刻倾诉，可能更需要可信赖的对象和充分的隐私。可以自己决定分享多少。',
      '转换环境、获得一点自由，可能有助于平复情绪。回来之后再看看原来的担忧。',
      '明确安排常能带来安全感。除了把事情处理好，也可以说说想得到什么支持。',
      '暂时从事件中抽离，可能更容易辨认情绪。给自己空间，也给在意的人一个回应时间。',
      '音乐、独处或安静的陪伴，可能让感受慢慢沉淀。试着区分自己与他人的情绪。'
    ],
    Asc: [
      '进入新场合时，先行动、再调整的做法容易给人直接爽快的印象。',
      '面对陌生环境，先熟悉节奏再做决定，往往显得沉稳而有耐心。',
      '从一个问题或一段闲聊开始，容易让初次见面的人感到好奇与亲切。',
      '先看气氛、留意别人是否自在，可能是你进入新关系的方式。',
      '鲜明的表达和热情的招呼，可能是人们初见时先注意到的部分。',
      '先看清流程、找出可以帮忙的小事，常给人细心可靠的印象。',
      '从共同点开始交谈，照顾在场不同人的感受，可能是你熟悉新环境的方式。',
      '先观察谁值得信任，再决定透露多少，可能给初识的人留下谨慎内敛的印象。',
      '把话题引到见闻、观点或下一次尝试，容易让人感到坦率而开朗。',
      '先弄清各自职责与预期，容易让初识的人看到认真、有分寸的一面。',
      '用独到的观察打开话题，可能让人很快记住你看问题的角度。',
      '顺着现场气氛调整语气、给别人留出表达余地，常给人温和的第一印象。'
    ],
    Mercury: [
      '沟通时适合先讲结论，再留出时间让对方提问。','从具体例子入手，反复核实，容易把复杂的事讲清楚。',
      '通过交谈和比较多方信息来学习，记得标清消息来源。','记忆常和当时的感受连在一起，叙事时不妨多交代背景。',
      '有画面的故事容易引起共鸣，讲完也听听别人的版本。','擅长从细节中发现差异，讨论前可先说明全貌。',
      '思考时愿意替几方设想，表达结论时可以更明确一些。','对话里常想追问动机，先确认对方愿意谈到多深。',
      '先抓住全局，再用两三个实例检验自己的推论。','按次序说明依据和限制，能让讨论更有条理。',
      '从另一个角度重新提问，往往能打开讨论的空间。','善用联想和比喻传递意思，约定细节时可以再核对一次。'
    ],
    Venus: [
      '在关系里，直接发出邀约可能比等人猜中更自在。','用一顿饭、一次陪伴表达在意，也留心对方喜欢怎样被照顾。',
      '彼此有聊不完的话题，也许就是吸引力的来源。','对共同回忆的珍惜，常体现在熟悉而细微的照顾里。',
      '欣赏和被欣赏都很重要，试着明确说出喜欢对方哪一点。','替对方把小事做好是关心，也可以问一问对方需要什么。',
      '看重相处时的公平与体面，也给真实的分歧留出位置。','深度的信任与坦诚很重要，亲密也允许彼此保有隐私。',
      '一起探索陌生的地方或观点，可能为关系增添乐趣。','说到做到和长期陪伴，常是表达情感的重要方式。',
      '平等的友谊和各自的空间，可能是亲近彼此的起点。','容易被温柔和想象力打动，也值得留意现实中的相互付出。'
    ],
    Mars: [
      '有目标时适合迅速试做，开始前先说明自己的打算。','行动靠稳定积累，分歧出现时也可以早点说出不满。',
      '讨论与试验能激起行动力，留心同时开启的事情有多少。','为了保护在意的人或空间，可能更愿意采取行动。',
      '有机会展示成果或带队时容易投入，也给伙伴表现的机会。','把任务分解到可以动手的程度，有助于跨过犹豫。',
      '争取共识前可以先讲清自己的底线，让合作更直接。','认定目标后适合持续深挖，也给自己设置暂停和复盘的时点。',
      '看得见行动的意义时更愿意出发，可以提前想好收尾步骤。','有明确次序与期限的计划，更容易转化成持续的行动。',
      '遇到不合用的规则，或许会想和同伴尝试新的做法。','受灵感或共情触动时，不妨先选一件力所能及的小事。'
    ],
    Jupiter: [
      '一次自己做主的尝试，可能比等待充分准备更有启发。','持续培养一项手艺，在看得见的进步中拓宽经验。',
      '多方阅读与短途探索能带来新视角，别忘了整理收获。','从家人、社区或照顾他人的经历中重新理解归属。',
      '教别人创作、分享所长，也是发展自己的一条路。','改进具体的方法，在服务与练习中积累见识。',
      '借助不同立场之间的对话，重新理解公平和互惠。','追问复杂问题背后的成因，往往能打开新的理解。',
      '通过旅行、研读或跨文化交流，检验原有信念。','把远大目标拆成可以逐步承担的责任，给成长留出时间。',
      '和背景各异的人一起做实验，观察集体如何产生新想法。','艺术、想象与关怀能拓宽视野，也需要切实的行动。'
    ],
    Saturn: [
      '练习独立做决定，也为自己的尝试留出试错空间。','梳理够用和想要之间的区别，建立稳定的生活节奏。',
      '表达前重视准确，试着在尚有疑问时也开口讨论。','在照顾家庭的责任与自己的归属需求之间划出边界。',
      '公开表达需要练习，可以从愿意分享的小作品开始。','认真设定标准，也要确定哪些细节无需继续修正。',
      '合作中的责任可以具体商量，公平并不要求事事平分。','在共享资源或隐私之前，先约定可以接受的范围。',
      '留意哪些观念能经受反例，给信念留出修订空间。','承担长期任务时，定期检查职责是否仍然合适。',
      '参与群体时，练习同时保有独立意见与对同伴的承诺。','把关怀落实为能持续的帮助，注意自己可以承担多少。'
    ],
    Uranus: ['开拓与个人自主','资源分配和物质生活','信息流动与传播','居住方式与家庭结构','创作与个人表达','劳动与技术流程','关系中的平等与约定','共享资源与隐私','教育、旅行与信念','权威与组织制度','社群与协作网络','艺术感知与精神生活'],
    Neptune: ['英雄与开创','丰足与安稳','知识与传播','家园与归属','舞台与个人光彩','秩序与服务','和谐关系与公正','深度信任与隐秘体验','远方与共同信念','成就与社会秩序','集体理想与技术愿景','慈悲与精神联结'],
    Pluto: ['个人力量与竞争','资源掌控与占有','知识与话语权','家族模式与归属','个人创造与影响力','分工与效率标准','关系中的权力分配','深层信任与共同资源','信仰与文化边界','制度与社会权威','群体力量与技术变革','共同想象与精神寄托'],
    MC: ['率先尝试、独立开创','耐心积累、维持品质','传递信息、连接不同领域','照顾他人、营造归属感','公开表达、带动团队','分析问题、改进细节','协调分歧、重视公平','深入调查、处理复杂问题','传播理念、拓宽视野','管理责任、建立长期秩序','创新方法、推动协作','艺术表达、理解他人感受']
  };
  function reading(key,lon,house) {
    if (typeof key !== 'string') return '';
    const k = bodies.find(([id,cn]) => key === id || key === cn)?.[0] ||
      ({Asc:'Asc',ASC:'Asc',asc:'Asc',上升:'Asc',上升点:'Asc',MC:'MC',mc:'MC',天顶:'MC'})[key];
    if (!Array.isArray(prompts[k])) return '';
    const text = prompts[k][index(lon)];
    const line = k === 'Uranus' ? '这是同代人共享的星象，可用来思考时代怎样改变' + text + '。'
      : k === 'Neptune' ? '这一代人对' + text + '的想象里，哪些愿景值得追求，哪些有待核实？'
      : k === 'Pluto' ? '这一代人的共同主题之一，是重新认识' + text + '。'
      : k === 'MC' ? '谈到公众角色，可以想一想，你希望别人怎样看待你在' + text + '方面的表现？'
      : text;
    return line + (Number.isInteger(house) && houses[house-1] ? '可结合' + houses[house-1] + '来观察。' : '');
  }
  const themes = {
    太阳:'自我表达',月亮:'情感需要',水星:'思考与交流',金星:'审美与亲密感',火星:'采取行动',
    木星:'扩展视野',土星:'承担责任',天王星:'寻求改变',海王星:'发挥想象',冥王星:'掌握主动权'
  };
  function aspectReading({a,b,degree}) {
    if (!themes[a] || !themes[b]) return '';
    const x = themes[a], y = themes[b];
    switch (degree) {
      case 0: return '合相象征两个主题紧密相连。在什么情况下，' + x + '和' + y + '会同时出现？';
      case 60: return '六合提示可以主动创造配合的机会。怎样让' + x + '为' + y + '提供帮助？';
      case 90: return '刑相象征需要磨合的地方。' + x + '和' + y + '发生冲突时，哪一项可以先做调整？';
      case 120: return '拱相常被理解为自然的配合。回想一次' + x + '和' + y + '互相促进的经历。';
      case 180: return '对冲提示同一个问题的两端。在' + x + '和' + y + '之间，哪一边较常被忽略？';
      default: return '';
    }
  }
  globalThis.Astro = {chart,sign,signs,glyphs,format,reading,aspectReading,houses};
})();
