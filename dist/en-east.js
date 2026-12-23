'use strict'
// Descriptive English labels and concise modern paraphrases. The original
// texts remain intact in Yi, Yao and Study for Chinese display and searching.
;(() => {
 const trigrams={乾:'Qian',兑:'Dui',离:'Li',震:'Zhen',巽:'Xun',坎:'Kan',艮:'Gen',坤:'Kun'}
 const phases={木:'Wood',火:'Fire',土:'Earth',金:'Metal',水:'Water'}
 const polarity={阴:'yin',阳:'yang'}
 const lines={初爻:'Line 1',二爻:'Line 2',三爻:'Line 3',四爻:'Line 4',五爻:'Line 5',上爻:'Line 6'}
 const dict={
 ...trigrams,...lines,
 '请完整填写起卦日期和时间。':'Enter a date and time for the reading.',
 '请填写 1900 至 2100 年间的有效日期和时间。':'Enter a valid date and time between 1900 and 2100.',
 '请选择起卦方法。':'Choose a casting method.',
 '报数请填写 1 至 999999999 的整数。':'Enter a whole number between 1 and 999999999.',
 '请自下而上输入六爻，每爻只能是 6、7、8 或 9。':'Enter six lines from the bottom up, using 6, 7, 8 or 9.',
 '起卦时间':'Casting time','北京时间 UTC+8':'Beijing time (UTC+8)','取当前时间':'Use current time','公历日期':'Gregorian date','时刻':'Time','占日分界':'Day boundary','午夜 00 时换日':'Midnight (00:00)','子初 23 时换日':'Start of Zi hour (23:00)',
 '《增删卜易》':'Zengshan Buyi','装卦取法对照':'Line assignment reference','《梅花易数》卷一':'Plum Blossom Divination, Vol. 1','卷二 · 体用':'Vol. 2 · Body and function','《周易》':'Book of Changes',
 '年月日时':'Date & time','物数配时':'Count & hour','双数起卦':'Two numbers',
 '按农历年支、月、日之和取上卦，再加时支数取下卦及动爻。正月初一换年，午夜换日，闰月按本月数。':'Add the lunar year branch number, month and day for the upper trigram. Add the hour branch for the lower trigram and changing line. The year begins at Lunar New Year and the day at midnight. A leap month repeats the month number.',
 '可用眼前物件的个数起卦。物数取上卦，时支数取下卦，两数之和取动爻。':'Count nearby objects for the upper trigram. Use the hour branch number for the lower trigram and the sum for the changing line.',
 '依次报两个正整数。第一数取上卦，第二数取下卦，两数之和取动爻。此处用双数约定，不另加时辰。':'Enter two positive integers. The first sets the upper trigram, the second sets the lower trigram and their sum sets the changing line. This method omits the hour.',
 '物件数量':'Object count','第一数 · 上卦':'First · upper','第二数 · 下卦':'Second · lower','填写正整数':'Positive integer',
 '以时或数起卦，辨体用，察互卦与变卦。':'Cast by time or number, then compare the primary, nuclear and resulting hexagrams.',
 '占问事项':'Your question','选填':'Optional','想通过这个卦了解什么？':'What would you like to explore?',
 '开始起卦':'Cast hexagram','先天八卦数':'Earlier Heaven numbers',
 '卦数除以八，动爻数除以六，余零分别取八和六。地支由子一顺数至亥十二。':'Take the remainder after dividing by 8 for each trigram and by 6 for the changing line. A zero counts as 8 or 6 respectively. Count the branches from Zi (1) to Hai (12).',
 '动爻所在的三爻卦为用，另一卦为体。体代表所考察的主体，用代表事情或外在条件。':'The trigram with the changing line is the function (Yong), representing the situation. The other is the body (Ti), representing the subject.',
 '试读古例 · 观梅占':'Explore the plum blossom example',
 '观梅占 · 辰年十二月十七日申时（取同干支条件的现代日期复算）':'Plum blossom example · Chen year, month 12, day 17, Shen hour (reconstructed with a matching modern date)',
 '观梅占':'Plum blossom example','本卦':'Primary','互卦':'Nuclear','变卦':'Resulting','三卦':'Three hexagrams',
 '体用比和':'Matching phases','体与用五行相同。可以找出双方已有的共识，也检查是否把相似的习惯误当作相同的目标。':'Body and function share a phase. Where do you already agree? Check whether similar habits really imply a shared goal.',
 '体生用':'Body nourishes function','体的五行生用，传统上取向外付出之象。列出维持这件事需要投入的时间，再想想能否长期承担。':'The body nourishes the function, suggesting an outward investment. Estimate the time required and consider whether you can sustain it.',
 '体克用':'Body checks function','体的五行克用，可从主动约束条件来理解。哪些环节确实由自己掌握，哪些还需要别人的配合？':'The body checks the function. Which conditions can you actively shape, and which require cooperation?',
 '用克体':'Function checks body','用的五行克体，可借来观察外在限制。辨认一个暂时无法改变的条件，并为它留出余地。':'The function checks the body. Identify an external constraint you cannot change just yet and allow room for it.',
 '用生体':'Function nourishes body','用的五行生体，可以留意外部支持。试着找出一项已经落实的帮助，分清口头意向与可用资源。':'The function nourishes the body, suggesting outside support. Which offers of help have already become resources you can use?',
 '点选卦名可查阅完整卦爻辞。金色标出本卦的动爻。':'Select a hexagram to read its judgment and all six lines. Gold marks the changing line.',
 '体用与五行':'Body, function and the five phases','卦辞与动爻':'Judgment and changing line',
 '取本卦二三四爻为下互，三四五爻为上互，与原体卦分别对照。':'The lower nuclear trigram uses lines 2–4 and the upper uses 3–5. Compare each with the original body trigram.',
 '本例纯卦仍按同一规则取互，另有改取变卦之互的说法。':'This reading applies the same method to the pure hexagram. Other traditions use the nuclear trigram pair of the resulting hexagram.',
 '体用取象帮助梳理条件与变化，无法据此确定事情的结果。':'These symbols can help you examine conditions and changes. They cannot determine the outcome.',
 '起卦依据':'Calculation','上卦':'Upper trigram','下卦':'Lower trigram','动爻':'Changing line','第一数':'First','第二数':'Second','物数':'Count','，再加':' + ',' 余 ':' remainder ','，取 ':', use ',
 '子初换日':'Day starts at 23:00','午夜换日':'Day starts at 00:00','北京时间':'Beijing time',
 '这条旧记录没有起卦日期，保留卦象与纳甲，不补算六神、旬空或月破。':'This older reading has no casting date. The hexagram and Na Jia assignments remain available. The six spirits, void branches and monthly clashes require a date.',
 '节月':'Solar month','占日':'Casting day','所在旬':'Ten-day cycle','旬空':'Void branches',
 '青龙':'Azure Dragon','朱雀':'Vermilion Bird','勾陈':'Hooked Array','螣蛇':'Serpent','白虎':'White Tiger','玄武':'Black Tortoise',
 '六爻纳甲表，可横向滚动':'Six Lines Na Jia table, scroll horizontally',
 '爻位':'Line','六神':'Spirit','爻象':'Form','世应':'Role','动化':'Changes','伏神':'Hidden relations',
 '兄弟':'Siblings','子孙':'Children','妻财':'Wealth','官鬼':'Authority','父母':'Parents',
 '本宫':'Origin','一世':'Stage 1','二世':'Stage 2','三世':'Stage 3','四世':'Stage 4','五世':'Stage 5','游魂':'Wandering spirit','归魂':'Returning spirit',
 '与宫同五行':'The line shares the palace phase','宫生爻':'The palace nourishes the line','宫克爻':'The palace checks the line','爻克宫':'The line checks the palace','爻生宫':'The line nourishes the palace',
 '自下而上读，○ 为老阳，× 为老阴。动化栏只列动爻对应的变爻，六亲仍按本宫':'Read from the bottom up. ○ marks old yang and × marks old yin. The changes column shows only moving lines. Relations use the original palace phase of ',
 '左右滑动查看完整表格。':'Swipe sideways for the full table.',
 '世应 · 自身与对方':'Self and counterpart','世居':'Self on ','应居':'Counterpart on ',
 '世应同属':'Both share the phase of ','，五行比和':', so their phases match','世爻生应爻':'The self nourishes the counterpart','世爻克应爻':'The self checks the counterpart','应爻克世爻':'The counterpart checks the self','应爻生世爻':'The counterpart nourishes the self',
 '可借此审视双方的角色，不单凭生克断成败。':'Use this to reflect on both roles. The phase relationship alone cannot determine the outcome.',
 '动变与伏神':'Changing lines and hidden relations','六爻皆静，未发生动变。':'All six lines remain unchanged.',
 '以本宫首卦':'Missing relations come from the corresponding lines of the palace hexagram ',
 '。以本宫首卦':'. Missing relations come from the corresponding lines of the palace hexagram ',
 '同位补出本卦缺少的六亲，':'. ',
 '本卦六亲俱全，无须另取伏神。':'All relations are present. No hidden relations need to be added.',
 '查阅装卦规则与出处':'Assignment rules and sources',
 '京房八宫以八纯卦为首，从初爻依次累变至五爻，再返变四爻成游魂，复内卦成归魂。世位依次为上、初、二、三、四、五、四、三，应爻相隔三位。':'In Jing Fang’s eight palaces, start from each doubled trigram. Change lines 1–5 in succession, reverse line 4 for the wandering spirit, then restore the inner trigram for the returning spirit. The self occupies lines 6, 1, 2, 3, 4, 5, 4 and 3 respectively. The counterpart sits three lines away.',
 '内卦':'Inner trigram','外卦':'Outer trigram','。以':'. Take ',
 '为我，同我兄弟、我生子孙、我克妻财、克我官鬼、生我父母。':' as the reference. The matching phase represents siblings, its output children, what it checks wealth, what checks it authority and its source parents.',
 '日起':' days start with ','，自初爻顺排青龙、朱雀、勾陈、螣蛇、白虎、玄武，循环到上爻。':'. From the bottom up, cycle through Azure Dragon, Vermilion Bird, Hooked Array, Serpent, White Tiger and Black Tortoise. ',
 '日属':' day belongs to the ','旬，旬内未轮到的两支为':' cycle. Its two unused branches are ',
 '，标「空」。月建取节气月支':', marked “void”. The solar month branch is ','，与月建相冲的支标「破」。':'. The opposite branch is marked “clash”.',
 '延伸阅读':'Further reading','从经典原文、概念辨析和排盘实例入手，逐篇研习。':'Read primary texts, explore key concepts and follow worked examples.',
 '全部':'All','玄学':'Metaphysics','神学':'Theology','易经':'I Ching','占星':'Astrology','奇门':'Qi Men',
 '搜索标题或正文':'Search titles and text','搜索文章':'Search articles','这个分类下未找到文章，请更换关键词或切换分类。':'No articles found. Try a different term or category.',
 '六十四卦':'64 Hexagrams','太极八卦':'Eight Trigrams',
 '按通行本卦序排列，点选任一卦查阅卦辞、爻辞和白话解读。':'Select any hexagram in the traditional sequence to read its judgment, six lines and modern interpretation.',
 '六爻起卦':'Cast six lines','输入序号、卦名或上下卦名':'Search by number, hexagram or trigram','搜索卦象':'Search hexagrams','没有匹配的卦象。':'No matching hexagrams.',
 '卦辞':'Judgment','爻辞':'Line text','白话解读':'Interpretation','用九：见群龙无首，吉。':'All nines · A gathering of dragons without a leader. Auspicious.','用六：利永贞。':'All sixes · Lasting constancy is favorable.',
 '老阴':'Old yin','少阳':'Young yang','少阴':'Young yin','老阳':'Old yang',
 '三钱六掷，自下而上成卦。依京房八宫纳甲，列世应、六亲与六神。':'Cast three coins six times. Read from the bottom up using Jing Fang’s Eight Palaces and Na Jia.',
 '例如，推进这次合作前，我还需要了解什么？':'What else should I learn before pursuing this partnership?',
 '一键起卦':'Quick cast','逐爻投掷':'Line by line','手动录入':'Manual entry','三钱起卦法':'The three-coin method',
 '每枚钱一面记 2，另一面记 3。三枚相加得一爻，共投六次。':'Score one side of each coin as 2 and the other as 3. Add all three scores for each line. Toss six times.',
 '6 为老阴，7 为少阳，8 为少阴，9 为老阳。老阴变阳，老阳变阴，少阴与少阳不变。':'6 is old yin, 7 young yang, 8 young yin and 9 old yang. Old lines reverse polarity. Young lines stay as they are.',
 '可用实物钱币手动录入，也可用浏览器随机模拟。卦象适合从不同角度思考问题，不预示必然结果。':'Enter your own coin tosses or simulate them in the browser. Use the symbols for reflection. They cannot predict a certain outcome.',
 '按投掷先后，从初爻到上爻填写。':'Enter the tosses in order, from the bottom line up.',
 '查看卦象':'View hexagram','默想一件具体的事，准备好后一次投出六爻。':'Focus on one question. When ready, cast all six lines at once.',
 '待投掷':'Pending','投掷':'Cast ','重置':'Reset','静卦':'Unchanging','三钱法':'Three coins','象意参考':'Symbolism','查看全部爻辞':'Read all six lines','六爻皆静':'No changing lines',
 '本次没有老阴或老阳，卦象保持不变。可从本卦的上下卦入手，观察两种意象怎样共同描述当下的处境。':'No old yin or old yang appeared. Compare the upper and lower trigram images to see how they describe the situation together.',
 '动爻与爻辞':'Changing lines and their texts','六爻记录':'Six-line record','自下而上':'Bottom to top',
 '本卦金色爻为动爻。可先对照本卦理解原有处境，再思考动爻与变卦提示的变化。':'Gold marks the changing lines. Start with the primary hexagram, then consider the shifts suggested by the changing lines and resulting hexagram.',
 '本卦六爻均为少阴或少阳。':'Each line is young yin or young yang.',
 '后天八卦采用南上北下，点选卦象查看三爻结构与取象。':'In the Later Heaven arrangement, south is at the top. Choose a trigram to explore its lines and imagery.',
 '方位':'Direction','五行属':'Phase · ','从初爻读起':'Reading from the bottom','卦象':'Imagery',
 '实线为阳，断线为阴。':'Solid lines are yang and broken lines are yin.',
 '太极图以阴阳相抱、各含一点对方的颜色表示相互依存。三爻有八种组合，两个三爻卦上下相重，就得到六十四卦。':'The Taiji symbol shows interdependence. Each half holds a dot of the other color. Three lines form eight trigrams, and stacking two trigrams gives 64 hexagrams.',
 '依回归黄道划分，每个星座占 30°。选择星座查看传统象征。':'Each tropical zodiac sign spans 30°. Choose one to explore its traditional meaning.',
 '生成我的星盘':'Create my chart','基本模式':'Cardinal','固定模式':'Fixed','变动模式':'Mutable','传统守护星':'Traditional ruler','火象':'Fire','土象':'Earth','风象':'Air','水象':'Water',
 '太阳落在':'Sun in ','月亮落在':'Moon in ','上升落在':'Ascendant in ',
 '黄经区间包含起点，不含终点。太阳进入各星座的时刻每年略有不同，出生在交界日期请用本命星盘核对。':'Each range includes its starting longitude and excludes its end. The Sun enters a sign at a slightly different time each year. Check your birth chart if your birthday falls near a boundary.'
 }

 Object.assign(dict,{
 '计算方法与资料来源':'Methods and sources',
 '支持公历 1900 至 2100 年。输入为当地钟表时间，未填写秒时按整分。靠近交节、换座、换时辰或夏令时边界，请核对原始记录。':'Use local clock time between 1900 and 2100. Seconds default to zero. Check your original records near changes of solar term, sign, double hour or daylight saving time.',
 '天文与星盘':'Astronomy and birth charts',
 '计算地心视黄经。采用回归黄道，以春分点为零度，上升所在星座为第一宫。合相、对冲容许度 8°，刑、拱 6°，六合 4°。逆行用前后各一小时的位移估算，留点附近可能不稳定。高纬度上升点也可能对时间很敏感。首页插画为装饰，实时月相见「今日天象」。':'calculates apparent geocentric ecliptic longitude. The tropical zodiac starts at the March equinox. The rising sign fills the first house. Orbs are 8° for conjunctions and oppositions, 6° for squares and trines, and 4° for sextiles. Retrograde motion is estimated an hour either side of the time and can be uncertain near stations. At high latitudes the Ascendant can be especially sensitive to timing. The home illustration is decorative. See Today’s Sky for the current Moon phase.',
 '时间与地点':'Time and place',
 '使用浏览器的 IANA 时区数据。中国大陆城市默认北京时间，早年时区资料可能不完整。城市中心坐标参考':'We use your browser’s IANA time zone data. Cities in mainland China default to Beijing time. Earlier records may be incomplete. City center coordinates come from',
 '），经筛选、汉化与取整。真太阳时以当地太阳时角加十二小时计算，参见':'), selected, localized and rounded. Apparent solar time adds twelve hours to the local hour angle of the Sun. See the ',
 '美国海军天文台说明':'US Naval Observatory explanation','八字与奇门':'BaZi and Qi Men','采用':'Using',
 '推算农历、干支与节气。立春换年、十二节换月，取实际交节时刻。日时可选真太阳时，农历显示按所选日期查算。子初与午夜换日影响日柱，子时干支均从 23 时连排。时家奇门依拆补法起局，日符头定元，中五寄坤，天禽随芮。参阅':'for lunar dates, stems, branches and solar terms. The year changes at Start of Spring and months at the exact times of the twelve sectional terms. Day and hour can use apparent solar time. The lunar date follows the selected date. The day pillar may change at 23:00 or midnight, while the Zi hour always starts at 23:00. Hourly Qi Men uses the Chai Bu method. The five-day leader sets the period, palace 5 lodges in Kun and Tian Qin follows Tian Rui. See ',
 '《遁甲演义》':'Dun Jia Yan Yi','周易与传统解读':'The Book of Changes and interpretation',
 '采用三钱法与通行本卦序，卦爻辞为简体整理，版本之间存在异文与断句差异。参看':'The three-coin method uses the traditional hexagram order. Chinese texts use simplified characters. Editions vary in wording and punctuation. English judgments and line texts are concise paraphrases. See ',
 '《周易正义》':'Zhou Yi Zheng Yi','。解读为象征联想，供研习与自我梳理，不具有确定的预测效力。':'. Symbolic readings support study and reflection. They cannot reliably predict events.',
 '本地记录':'Local records','点选保存后，资料以明文存入本浏览器，可在「我的记录」删除。共用设备请谨慎保存。打印可通过系统打印面板另存为 PDF。':'Saved records are stored as plain text in this browser. Delete them from My Readings. Take care on shared devices. Your system print dialog can also save a PDF.',
 '日期或时间无效，请检查输入。':'Check the date and time.',
 '以问事时地起局，观九宫之中星、门、神的分布。':'Map the stars, doors and spirits across the nine palaces at the time and place of your question.',
 '转盘奇门 · 拆补法':'Rotating plate · Chai Bu',
 '节气定阴阳遁，日符头定三元。中五寄坤二，天禽随天芮。九宫图采用南上北下。':'The solar term sets yin or yang, and the five-day leader sets the period. Palace 5 lodges in Kun 2, with Tian Qin following Tian Rui. South is at the top.',
 '请使用问事发生时的当地时间。流派对置闰、寄宫和换日有不同约定。':'Use local time for the question. Traditions vary in intercalation, palace placement and day boundaries.',
 '起局排盘':'Cast chart','天蓬':'Tian Peng','天芮':'Tian Rui','天冲':'Tian Chong','天辅':'Tian Fu','天禽':'Tian Qin','天心':'Tian Xin','天柱':'Tian Zhu','天任':'Tian Ren','天英':'Tian Ying','天芮禽':'Rui + Qin',
 '休门':'Rest','死门':'Death','伤门':'Injury','杜门':'Closure','开门':'Opening','惊门':'Shock','生门':'Life','景门':'View','休整、调和。适合回顾节奏与恢复所需的条件。':'rest and balance. Consider your pace and what would help you recover.',
 '生长、积累。看看手边有哪些资源可以逐步培育。':'growth and accumulation. Which resources could you cultivate over time?',
 '冲劲与摩擦。先辨明争议，给行动留下缓冲。':'drive and friction. Clarify the disagreement and give yourself time before acting.',
 '闭藏与界限。检查哪些信息需要保护，哪些需要共享。':'privacy and boundaries. Decide which information to protect and which to share.',
 '形象、文书与呈现。核对表达的内容和他人看到的是否一致。':'images, documents and presentation. Compare what others see with what you meant to convey.',
 '结束与停滞。适合梳理该收尾的事项，门名不预示人身吉凶。':'endings and delays. Review what needs wrapping up. The door’s name says nothing about physical danger.',
 '意外、言语。先分辨消息来源，再决定如何回应。':'surprises and speech. Check the source of news before responding.',
 '开放、沟通。寻找可以明确提出请求的对象和渠道。':'openness and communication. Who can hear your request and how can you reach them?',
 '太阴':'Moon','九地':'Nine Earths','九天':'Nine Heavens','中宫':'Center',
 '正北':'North','西南':'Southwest','正东':'East','东南':'Southeast','中央':'Center','西北':'Northwest','正西':'West','东北':'Northeast','正南':'South',
 '南上北下。各宫依次列八神、九星与天盘干、八门与地盘干。天芮禽为天芮携天禽。':'South is at the top. Each palace shows its spirit, star and heaven stem, then its door and earth stem. Rui + Qin means Tian Rui carries Tian Qin.',
 '起局信息':'Chart details','符头':'Five-day leader','旬首':'Cycle leader','值符':'Chief','值使':'Envoy','时空亡':'Hour void','驿马':'Traveling Horse',
 '值使门取象':'Envoy door imagery','位于':' lies in the ','，取象于':' and signifies ',
 '方向仅表示盘面落宫。时家奇门属于传统象数体系，不能据此判断现实事件的成败或安全。':'Directions describe positions on the chart. These traditional symbols cannot establish safety or predict real-world outcomes.',
 '上元':'Upper period','中元':'Middle period','下元':'Lower period',
 '上互为':'Upper nuclear trigram · ','下互为':'Lower nuclear trigram · ',
 '比和':'match','体为':'Body · ','，用为':' / Function · ','，取':', yielding ','化为':' changes to ','时辰':'double hour'
 })
 const names=[
 'Heaven','Earth','Initial Difficulty','Inexperience','Waiting','Conflict','The Army','Union',
 'Small Restraint','Treading','Peace','Stagnation','Fellowship','Great Possession','Modesty','Enthusiasm',
 'Following','Repair','Approach','Contemplation','Biting Through','Grace','Splitting Apart','Return',
 'Innocence','Great Restraint','Nourishment','Great Excess','The Abyss','Fire','Influence','Duration',
 'Retreat','Great Power','Progress','Light Obscured','The Family','Opposition','Obstruction','Release',
 'Decrease','Increase','Breakthrough','Encounter','Gathering','Rising','Exhaustion','The Well',
 'Transformation','The Cauldron','Thunder','Stillness','Gradual Development','The Marrying Maiden','Abundance','The Traveler',
 'Wind','Joy','Dispersion','Limits','Inner Trust','Small Excess','After Completion','Before Completion'
 ]
 const trigramText=[
 'Fire needs fuel to shine. What does your judgment depend on?',
 'Earth supports living things. Notice the everyday care that allows growth and ask what caregivers themselves need.',
 'Lakes meet like voices in a lively conversation. Leave space for differing views.',
 'Heaven in motion suggests vigor. Observe how an idea develops before choosing when to act or pause.',
 'Water flows through hollows. Where can you find firm footing when the way is uncertain?',
 'The mountain stands still. Set a boundary and decide what would be enough.',
 'Thunder breaks the silence. Notice your first response to sudden change.',
 'Wind and wood suggest gradual influence. Which small, repeated actions have changed the atmosphere around you?'
 ]
 const meanings={}
 const natural={天:'Heaven',地:'Earth',火:'Fire',水:'Water',山:'Mountain',泽:'Lake',雷:'Thunder',风:'Wind'}
 Yi.trigrams.forEach((t,i)=>{
  meanings[t.meaning]=trigramText[i]
  dict['查看'+t.name+'卦']='View '+trigrams[t.name]
  dict[t.name+'为'+t.nature]=trigrams[t.name]+' · '+natural[t.nature]
  dict[t.name+'上']=trigrams[t.name]+' above'
  dict[t.name+'下']=trigrams[t.name]+' below'
  for(const p of Object.keys(phases))dict[t.name+p]=trigrams[t.name]+' ('+phases[p]+')'
 })
 Yi.hexagrams.forEach((h,i)=>{
  if(h.upper!==h.lower)dict[h.full]=names[i]
  dict[h.full+' 之 ']=dict[h.full]+' → '
 })
 const rules=[
 [/([初二三四五上]爻)由([^，。]+?)化为/g,(_,n,x)=>lines[n]+' changes from '+x+' to '],
 [/([初二三四五上]爻)为([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥][木火土金水])，/g,(_,n,gz)=>lines[n]+' is '+gz+'. '],
 [/([上下]互为[乾兑离震巽坎艮坤][木火土金水])，/g,'$1. '],
 [/方位　([东西南北])　/g,(_,d)=>'Direction · '+({东:'East',西:'West',南:'South',北:'North'})[d]+' '],
 [/取本卦二三四爻为下互，三四五爻为上互，与原体卦分别对照。/g,s=>dict[s]+' '],
 [/([子丑寅卯辰巳午未申酉戌亥])时(?= |$)/g,'$1 hour'],
 [/^([子丑寅卯辰巳午未申酉戌亥])年 (\d+) ＋ (\d+) 月 ＋ (\d+) 日 =/g,'$1 year ($2) + month $3 + day $4 ='],
 [/^(甲[子寅辰午申戌])旬$/g,'$1 cycle'],
 [/农历(?=[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]年)/g,'Lunar date · '],
 [/第\s*(\d+)\s*卦/g,'Hexagram $1'],
 [/([乾兑离震巽坎艮坤])上([乾兑离震巽坎艮坤])下/g,(_,a,b)=>trigrams[a]+' over '+trigrams[b]],
 [/([下中上])爻为([阴阳])/g,(_,a,b)=>({下:'Bottom',中:'Middle',上:'Top'})[a]+' line is '+polarity[b]],
 [/自下而上 ([阴阳]+)/g,(_,v)=>'Bottom to top: '+[...v].map(x=>polarity[x]).join(', ')],
 [/动爻在([上下])卦，取(.)为用，静卦(.)为体。([初二三四五上]爻)由([阴阳])变([阴阳])，(.)变(.)。/g,
  (_,level,a,b,n,y,z,f,t)=>'The changing line is in the '+(level==='上'?'upper':'lower')+' trigram. '+trigrams[a]+' is the function and '+trigrams[b]+' the body. '+lines[n]+' changes from '+polarity[y]+' to '+polarity[z]+', turning '+trigrams[f]+' into '+trigrams[t]+'.'],
 [/([初二三四五上]爻)(动|由|伏|为|爻辞)/g,(_,n,v)=>lines[n]+({动:' changes',由:' from ',伏:' hides ',为:' is ',爻辞:' · Line text'})[v]],
 [/([乾兑离震巽坎艮坤][木火土金水])([生克与])(?=[乾兑离震巽坎艮坤][木火土金水])/g,(_,a,v)=>dict[a]+({生:' nourishes ',克:' checks ',与:' and '})[v]],
 [/([乾兑离震巽坎艮坤])宫([木火土金水])/g,(_,n,v)=>trigrams[n]+' palace ('+phases[v]+')'],
 [/([乾兑离震巽坎艮坤])纳/g,(_,n)=>trigrams[n]+' takes '],
 [/([木火土金水])定。/g,(_,p)=>phases[p]+'. '],
 [/([阴阳])遁([一二三四五六七八九])局/g,(_,v,n)=>(v==='阳'?'Yang':'Yin')+' Dun '+('〇一二三四五六七八九'.indexOf(n))],
 [/中5 · 中央/g,'Center 5'],
 [/ · (\d+) 宫$/g,' · Palace $1'],
 [/([乾兑离震巽坎艮坤])(\d)/g,(_,n,v)=>trigrams[n]+' '+v],
 [/([乾兑离震巽坎艮坤]) · ([东西南北]{1,2})/g,(_,n,v)=>trigrams[n]+' · '+(dict[v]||{东:'East',西:'West',南:'South',北:'North'}[v])]
 ]
 GXLocale.add(dict,rules)
 GXLocale.addExact({空:'Void',破:'Clash',世:'Self',应:'Other'})

 // Judgment | present-day reflection | short readings of lines 1 through 6.
 const passages=`A beginning, a way through, benefit and constancy.|The dragon hides and flies in its own time. What still needs practice? What responsibility are you ready to take on?|A hidden dragon waits.|A dragon appears in the field. Seek a wise person.|Work all day and stay alert at dusk. No blame.|A possible leap from the depths carries no blame.|A dragon flies in the sky. Seek a wise person.|A dragon that climbs too high has regrets.
The mare’s endurance brings success. An early loss of direction gives way to guidance. Friends gather southwest and part northeast. Steadiness favors peace.|Earth supports life and the mare travels far. What support would allow this effort to last?|Frost underfoot heralds solid ice.|Straight, square and great, at ease without rehearsal.|Keep excellence within. See royal work through without claiming it.|Tie the sack shut. Neither praise nor blame.|A yellow lower garment brings great good fortune.|Dragons fight in the wild. Their blood runs dark and yellow.
At a difficult beginning, hold steady. Establish helpers before setting out.|A seed stirs under the soil. Who could share the early difficulties with you?|Stay grounded and appoint helpers.|A rider circles in courtship. The woman waits ten years to marry.|Chasing deer without a guide leads into the woods. Better to stop.|The riders turn. A proposal can now go forward.|Favors are hard to distribute. Small steps fare better than grand ones.|The horses circle as tears of blood flow.
The learner seeks the teacher. A sincere first question receives an answer. Repeated testing wears out the exchange.|A spring emerges beneath the mountain. Turn uncertainty into one testable question, seek guidance and try it yourself.|Use discipline to lift ignorance, then release the fetters.|Patience with beginners benefits the household.|A marriage pursued only for wealth brings no benefit.|Isolation keeps ignorance in place.|An open beginner can learn.|Discipline should guard against harm without becoming aggression.
Trust and constancy bring light. Crossing the great river is favorable.|Clouds gather before rain. List the conditions needed for action and choose one preparation you can make now.|Wait in the outskirts with patience.|Wait on the sand. Some criticism passes.|Waiting in mud attracts trouble.|Wait amid blood and find a way out of the pit.|Food and drink sustain a steady wait.|Three unexpected guests arrive. Receive them with respect.
Sincere words meet obstruction. Stop midway, seek wise counsel and avoid the great crossing.|Heaven rises while water descends. Ask a neutral person to separate facts from each side’s assumptions.|End the dispute early and let criticism pass.|Withdraw after losing. Three hundred households escape harm.|Rely on old virtues. Serve without seeking credit.|Accept the outcome and return to peace.|Fair judgment brings great good fortune.|A belt of office is granted and taken back three times in a morning.
An experienced leader and steady discipline bring good fortune.|Water gathers beneath the earth. Agree on who coordinates the group and who answers for decisions.|March in good order or face danger.|A leader among the troops receives three royal appointments.|The army carries bodies in its wagons.|Making camp to the side brings no blame.|Protect the field. Put an experienced leader in command.|The ruler grants lands and homes. Choose recipients carefully.
Lasting sincerity unites people. The restless come, but arriving last carries danger.|Water follows the land. Before joining forces, discuss the commitments each person can keep.|Trust fills a vessel and brings unexpected good.|An alliance that comes from within prospers.|An alliance with the wrong people.|An outward alliance rests on constancy.|The ruler leaves one side of the hunt open. People can relax.|Union without a head ends poorly.
Dense clouds come from the western outskirts, but no rain falls yet.|Conditions are gathering. Finish one piece of preparation you can use again.|Return by your own path without blame.|A companion draws you back safely.|The cart loses a spoke and a couple quarrels.|Sincerity dispels fear and harm.|Trust binds neighbors who share their wealth.|Rain arrives at last. Near the full moon, further advance is risky.
One treads on the tiger’s tail and escapes a bite. The way opens.|When each step matters, learn the other person’s boundaries before deciding how far to go.|Simple conduct allows progress.|A quiet person walks a level path.|Impaired sight and gait invite a tiger’s bite. A warrior overreaches.|Fear and care on the tiger’s tail bring a good end.|Resolute steps still carry danger.|Look back at the path and examine its signs.
The small departs and the great arrives. Good fortune and success.|Heaven and earth meet. While communication flows, invite someone who seldom speaks to contribute.|Pull one clump of grass and connected roots come too. Advance together.|Include the distant, cross the river and avoid favoritism.|Level ground slopes again. Endure change and enjoy what sustains you.|Neighbors come freely in mutual trust.|King Yi gives his daughter in marriage with blessings.|The wall falls into the moat. Hold the army back and issue orders at home.
In a time of blockage the great departs and the small arrives. Integrity faces obstacles.|Heaven and earth draw apart. Where has information stopped flowing? Is further effort worthwhile?|Grass comes up with its roots. Hold steady together.|Accommodating others helps some while a greater person bears obstruction.|Shame lies concealed.|A mandate brings blessings to companions.|As obstruction eases, remember danger. Tie the roots to a mulberry.|Blockage topples. Joy follows hardship.
Fellowship in the open field favors a great crossing and steadfast conduct.|Beyond your usual circle, what can strangers share? State the reason for cooperation in one clear sentence.|Meet at the gate without blame.|Fellowship confined to the clan brings regret.|Troops hide and watch the hills for three years.|From atop the wall one refrains from attack.|Tears turn to laughter as allies reunite after struggle.|Fellowship in the outskirts leaves no regret.
Great success.|Fire in heaven illuminates abundance and responsibility. Take stock of time, knowledge and people. Who still lacks support?|Avoid harmful entanglement and remember the difficulty.|A great cart can carry the load forward.|A noble offers tribute to the sovereign.|Avoid a display of abundance.|Trust joined with dignity brings good fortune.|Heaven’s help favors every undertaking.
Modesty brings success. A person of integrity sees matters through.|A mountain hidden in the earth keeps its foundations. Name someone whose work behind a recent success went unseen.|Deep humility helps with a great crossing.|Modesty makes itself heard.|A diligent and modest person finishes well.|Let modesty show in action.|Even without wealth one can rally neighbors to act.|Modesty makes itself heard. Correct disorder in your own domain.
It is favorable to appoint leaders and mobilize the army.|Thunder rouses the earth. While enthusiasm is high, agree on a role for each willing person.|Boasting about enjoyment invites trouble.|Firm as stone, one acts before day’s end.|Looking up for approval and delaying bring regret.|Confidence draws friends together.|An enduring ailment falls short of destruction.|Absorption in pleasure can still give way to change.
Following with constancy brings success and no blame.|Thunder rests within the lake. Why do you want to follow? Which principles will you keep?|Roles change. Going beyond the gate brings useful contacts.|Clinging to the youth loses the adult.|Commitment to the adult loses the youth. Persist in what matters.|Gains from followers carry risk. Make your purpose clear.|Trust what is good.|Firm bonds hold. The king offers sacrifice at the western mountain.
Repair favors the great crossing. Attend to the three days before and after the starting day.|Find a recurring failure, repair the process and schedule a follow-up.|A child repairs the father’s mistakes. Danger ends well.|Correct the mother’s mistakes with flexibility.|Repairing the father’s mistakes brings minor regret but little blame.|Indulging old mistakes leads to embarrassment.|Repairing old faults earns respect.|One declines office and pursues higher work.
Approach with constancy brings success. The eighth month carries a warning.|Come close enough to see conditions firsthand and leave room for change.|Approach together with constancy.|A shared approach brings broad benefit.|Sweet words alone fail. Concern can prompt correction.|A wholehearted approach brings no blame.|Wise approach suits a ruler.|Generous approach brings good fortune.
Hands washed, offerings still to come. The pause draws reverent attention.|Before forming a judgment, consider the view of a participant and that of an observer.|A child’s view suits a beginner but limits an experienced person.|A narrow glimpse through a doorway.|Examine your own life before advancing or withdrawing.|Observe the country’s splendor as the king’s guest.|Examine your life and conduct.|Observe how a life affects others.
Success comes through biting through an obstacle. Justice may be applied.|Name the obstruction. In a dispute, agree first on evidence and a fair process.|Foot restraints cover the toes and check wrongdoing early.|A bite into soft flesh covers the nose.|A bite of dried meat reveals poison. Some regret, little blame.|Tough meat yields a metal arrow. Persistence helps.|Dried meat yields yellow gold. Stay alert.|A heavy cangue covers the ears. Misfortune.
Grace brings success in modest undertakings.|Fire below the mountain reveals its contours. Which details clarify your message and which obscure it?|Adorn the feet and walk instead of riding.|Adorn the beard.|Moist and shining grace calls for enduring steadiness.|White adornment and a swift white horse signal courtship.|A small bundle of silk in a hillside garden suffices.|Plain white adornment brings no blame.
Setting out is unfavorable.|As layers fall from the mountain, examine the foundations before adding weight.|The bed erodes at its feet.|The bed erodes at its frame.|Breaking away carries no blame.|The damage reaches the skin.|A line of fish suggests orderly favor among the palace attendants.|A great fruit remains. One receives a carriage, another loses a shelter.
The path turns back after seven days. Friends arrive safely and movement is favorable.|One yang line returns at the bottom. Restart a small helpful practice at a scale you can maintain.|Turn back before straying far.|A peaceful return.|Repeated returns bring danger but no blame.|Among others one returns alone.|A wholehearted return leaves no regret.|Missing the return brings disorder, defeat and a long delay.
Innocence and integrity favor success. Straying from them invites harm.|Thunder moves in its own rhythm. Compare what you observed with what you hoped would happen.|Acting without ulterior motive is favorable.|Work without counting the harvest first.|A passerby gains a tethered ox and a villager suffers an undeserved loss.|Steadiness carries no blame.|An unexpected illness passes in the ancient image.|Even sincere movement can go awry.
Steadiness, seeking sustenance away from home and crossing the river are favorable.|Heaven lies within the mountain. Choose a small real problem to test skills you have built up.|Danger makes stopping wise.|The cart’s axle strap comes loose.|Fine horses race. Practice driving and defense.|A young bull’s headboard checks its horns early.|A boar’s tusks have lost their threat.|The road of heaven opens.
Steady nourishment is favorable. Observe what feeds you and how you feed yourself.|The jaws suggest both intake and speech. Which messages and words deserve repeating?|Abandoning one’s own resources to envy another’s meal brings trouble.|Seeking nourishment uphill against the usual order is risky.|Turning away from nourishment brings prolonged difficulty.|Seeking support with a tiger’s focus can serve well.|Stay steady. The great crossing must wait.|Others depend on this source of nourishment. A difficult crossing is possible.
The ridgepole bends. Movement can open a way through.|Where has too much responsibility gathered? Consider sharing the load or strengthening a support.|Lay white rushes under the offering.|A dry willow sprouts again. An older man takes a young wife.|The ridgepole bends.|The ridgepole rises. Other distractions bring regret.|An old willow flowers. An older woman takes a young husband.|The crossing goes over one’s head. Misfortune without blame.
Amid repeated danger, trust and a steady heart lend worth to action.|Water runs through successive hollows. What actually helped you through a similar difficulty last time?|The traveler falls into a deeper pit.|Small gains are possible within danger.|Danger on every side. Pause before entering the pit.|Simple wine and earthen vessels pass through the window.|The pit fills only to the level ground.|Ropes and thorns hold someone for three years.
Steadiness brings success. Tending a cow is favorable.|Two flames need a continuing supply of fuel. What source helps you see clearly? What does it leave out?|Steps cross in confusion. Care averts blame.|A golden glow brings good fortune.|At sunset there is singing or the lament of old age.|A sudden blaze burns out and is discarded.|Tears and deep sighs give way to good fortune.|The ruler acts against the instigator and spares the others.
Mutual influence favors constancy and marriage.|A lake rests on a mountain. After expressing your feelings, allow the other person time to express theirs.|Influence reaches the big toe.|An impulse in the calf. Stillness helps.|The thigh follows another’s movement too readily.|Constancy dispels regret. Restless thoughts draw friends along.|Influence touches the back without regret.|Influence reaches jaw, cheeks and tongue.
Endurance brings success. A steady purpose favors movement.|Wind and thunder vary yet travel together. What small promise could survive a disrupted schedule?|Demanding depth too soon undermines constancy.|Regret fades.|Inconsistent conduct invites shame.|The hunt yields no game.|The old text contrasts the fortunes of wife and husband under rigid constancy.|Restless persistence brings trouble.
Retreat succeeds. Modest persistence is useful.|Heaven rises above a still mountain. Are you stepping back from an argument, a task or a pattern of relating?|The rear of the retreat is exposed. Avoid advancing.|Yellow oxhide binds so firmly that no one can loosen it.|A tethered retreat brings difficulty. Look after those who depend on you.|A willing retreat favors someone of integrity.|An honorable retreat favors constancy.|A spacious retreat is favorable in every respect.
Great strength calls for integrity.|Thunder fills the sky. What amount of force would be proportionate?|Strength in the toes makes a premature advance risky.|Steadiness brings good fortune.|A ram catches its horns in a hedge. Force has limits.|The hedge gives way. Strength moves to the axle of a great cart.|The ram slips away without regret.|Caught in a hedge, the ram can neither retreat nor advance. Acknowledge the difficulty.
A lord receives many horses and three audiences in a day.|Sunrise brings things into view. Show a tangible result and acknowledge your collaborators.|Progress meets resistance. Allow time for trust to grow.|Amid anxious progress a blessing comes from a royal grandmother.|The group gives its assent and regret fades.|Advancing like a hoarding rodent carries danger.|Set aside worry over gains and losses. Move forward.|Only a narrow purpose warrants pushing ahead with horns.
Keep your integrity through adversity.|Light sinks below the earth. If publicity would cause harm, first find someone trustworthy to listen.|A wounded bird lowers its wings. A traveler goes hungry and meets criticism.|A strong horse rescues someone wounded in the thigh.|A southern hunt captures the chief. Correction takes time.|Enter deeply enough to understand the darkness, then leave the courtyard.|Ji Zi conceals his light and keeps faith.|Light fades. A rise to heaven ends in a fall to earth.
The old text favors a woman’s constancy.|Wind rises from fire. Discuss a household task usually left to unspoken expectations. What division would feel fair?|Set boundaries in the household early.|Steady care at the center sustains the household.|Severity has costs, yet unchecked play leads to disorder.|Enrich the household and good fortune follows.|A ruler approaches the family without anxiety.|Trust joined with dignity ends well.
Small endeavors are favorable.|Fire rises and lake water settles. What small task could both sides undertake despite their differences?|A lost horse returns on its own. Meeting a difficult person brings no blame.|Meet the master in an alley.|The cart is dragged back. A painful beginning can still reach completion.|In isolation meet a trustworthy companion.|A relative bites through the obstacle. Going forward carries no blame.|Mud, ghosts and a drawn bow give way to recognition, marriage and rain.
The southwest is favorable, the northeast difficult. Seek an experienced guide and hold steady.|Water blocks the mountain path. Ask someone familiar with the route about detours and timing.|An obstructed advance gives way to an honorable return.|A servant faces repeated obstacles for the ruler’s sake.|Turn back when the way is blocked.|Return from obstruction and join others.|Friends come amid great difficulty.|A difficult advance gives way to a fruitful return. Seek counsel.
The southwest is favorable. If there is nothing left to do, return. Otherwise act early.|Tension eases after the storm. Resolve outstanding commitments and let everyone rest.|No blame.|A hunt yields three foxes and a yellow arrow.|Riding while carrying a burden attracts robbers.|Release the toe. A friend arrives in trust.|A person of integrity breaks free and wins trust.|A lord brings down a hawk from a high wall.
Sincere restraint is favorable. Two simple bowls suffice for an offering.|Remove one demanding formality. Can people still recognize your intention?|Finish your own work and go quickly to help. Weigh the cost.|Hold steady. Help without needless loss.|Three travelers lose one. A lone traveler finds a friend.|Relieve a difficulty and joy follows quickly.|A gift of great value comes. Even the oracle agrees.|Increase without loss. Help arrives from beyond the household.
Movement and a great crossing are favorable.|Wind and thunder help each other. Who most needs the time or experience you have to spare?|Use the opportunity for a substantial undertaking.|An invaluable gift arrives. Perseverance and royal offerings are favorable.|Hardship can bring a benefit. Report truthfully to the lord.|Take a middle path and the lord agrees to move the capital.|A generous heart inspires trust without asking for reward.|No one helps. A wavering purpose invites attack.
Declare the matter at court and warn your community. Avoid armed force and proceed with care.|Before taking a firm position, verify the facts and let those concerned respond.|The toes press forward before success is possible.|Sound a warning. Stay calm despite trouble at night.|Resolute action may meet rain and resentment. No blame.|An injured seat makes walking difficult. Advice goes unheard.|Cut through the weeds with measured resolve.|The warning is lost. Trouble follows.
The old marriage image warns against a hasty union with a powerful stranger.|Wind moves beneath heaven. When meeting someone new, consider how quickly you are making promises.|Apply a metal brake. Even a small pig may struggle.|A fish in the wrapping is best kept from guests.|Walking hurts, yet serious blame can be avoided.|The wrapping holds no fish and trouble follows.|A melon under leaves conceals beauty. Something falls from heaven.|Meeting with horns brings regret but no blame.
The king approaches the temple. Seek counsel, make a worthy offering and advance with constancy.|Water gathers over land. What should the group accomplish once assembled?|Trust wavers in the crowd. One call restores laughter.|A guiding hand brings people together. Sincerity makes a simple offering enough.|Gathering with sighs brings little gain. Going carries only slight regret.|Great good fortune removes blame.|Position draws a gathering. Lasting integrity can restore trust.|Tears and sighs bring no blame.
Seek a person of experience. An advance south is favorable.|Growth above ground relies on roots. Which basic skill can you practice this week?|A welcome ascent brings great fortune.|A sincere, simple offering suffices.|Rise into an empty city.|The king makes an offering at Mount Qi.|Ascend the steps with constancy.|In a dark ascent, steady effort still matters.
A mature person holds steady under pressure. Words alone struggle to win belief.|The lake runs low. Keep one manageable promise and let your actions speak.|A bare stump and a dark valley. Three years of isolation.|Even food and drink weigh heavily. Offerings are favored over an expedition.|Caught among rocks and thorns, one returns to an empty home.|A golden carriage delays arrival, yet the journey ends.|Punishment and ceremony burden someone. Relief comes gradually.|Tangled vines make movement seem regrettable. Acknowledging regret allows progress.
A town may move while the well remains. A broken jar at the last moment spoils the draw.|A well still needs a sound rope and jar. What prevents a shared resource from reaching its users?|Mud fills the old well. Even the birds stay away.|Water runs toward small fish and the jar leaks.|A clean well goes unused. Wise leadership could share its benefit.|Lining the well with masonry brings no blame.|A clear cold spring supplies drinking water.|Leave the well open for all to draw from.
When the day comes, trust makes change possible. Constancy dispels regret.|Water and fire press against each other. Explain a proposed change and give people time to shape it.|Bind firmly with yellow oxhide.|Change at the appointed time. Movement is favorable.|Three discussions of reform build trust. Rushing is dangerous.|Trust allows the mandate to change without regret.|A great person changes like a tiger. Confidence precedes divination.|A leopard changes its markings. Others change only their face. Hold steady.
Great good fortune and success.|Fire over wood cooks separate ingredients together. How can skills and people combine to make something useful?|Turn the vessel over to empty stale contents. An unexpected relationship bears fruit.|The vessel is full. An ailing rival cannot approach.|Changed handles prevent serving. Rain eventually dispels regret.|A broken leg spills the lord’s meal.|Yellow handles and a golden carrying bar favor constancy.|A jade carrying bar brings great good fortune.
Thunder first terrifies, then laughter returns. The ritual vessels remain steady.|Successive shocks test composure. What is the first thing that needs care right now?|Terror gives way to laughter.|Loss drives a climb to high ground. What was lost returns in seven days.|Trembling gives way to action without harm.|Thunder sinks into mud.|Repeated shocks bring danger, yet duties remain and little is lost.|A neighbor’s shock gives warning. Avoid rushing amid alarm.
Still the back. Move through the courtyard without becoming absorbed in self or others.|Mountains stand together. Choose a time to pause a recurring concern and observe how it feels.|Still the toes. Lasting constancy helps.|Still the calves. Frustration follows when companions cannot be helped.|Rigid restraint at the waist strains the back and troubles the heart.|Still the body without blame.|Still the jaws and put words in order.|Deep stillness brings good fortune.
Marriage proceeds in due order. Constancy helps.|Trees grow slowly on the mountain. What needs to be in place before your next step?|The wild goose reaches the bank. The young face danger and criticism.|The goose settles on a rock. There is food and companionship.|The goose reaches dry land. Family loss calls for protection.|The goose reaches a tree and finds a level branch.|The goose reaches the hill. After long delay, obstacles give way.|The goose reaches open ground. Its feathers adorn a ceremony.
The old marriage image warns against an expedition that offers no advantage.|Ancient marriage rules constrained people’s roles. Before entering a relationship, can both parties speak freely?|A younger bride joins the household. A halting step still moves forward.|Partial sight favors quiet constancy.|The bride waits, then returns in a secondary role.|The appointed time passes. A later marriage finds its moment.|King Yi’s daughter wears simpler sleeves than her attendant. The moon nears fullness.|An empty basket and a bloodless offering leave the ritual incomplete.
The king reaches abundance. Take heart at midday.|At noon things stand out clearly. Record what you have learned while conditions are favorable.|Meet a fitting partner. Time together earns recognition.|A dense screen reveals stars at noon. Trust can clear suspicion.|Even small stars appear at noon. The right arm breaks.|Through a heavy screen one sees the Dipper and meets an equal.|Brilliance arrives with praise and celebration.|A grand house shuts itself away. For three years no one appears.
A traveler can find modest success through steadiness.|Fire passes over the mountain. Learn local customs and make only promises you can keep after leaving.|A traveler absorbed in petty details invites trouble.|An inn offers shelter, provisions and a reliable helper.|The inn burns and the helper is lost.|A temporary place and tools still leave the heart unsettled.|An arrow spent on a pheasant eventually brings recognition.|A bird’s nest burns. The traveler’s laughter turns to tears.
Modest progress favors going forward and seeking an experienced person.|Wind arrives in repeated gusts. Say something difficult in concrete terms and later check how it was heard.|Advance and retreat call for a soldier’s discipline.|Beneath the bed, repeated appeals to ritual specialists end well.|Repeated submission brings embarrassment.|The hunt yields three kinds of game.|Despite a poor beginning, preparation before and after the Geng day brings a good end.|Beneath the bed one loses tools and resources.
Joy flourishes with constancy.|Joined lakes evoke the pleasure of exchanging ideas. Leave a pause for disagreement.|Harmonious joy brings good fortune.|Sincere joy dispels regret.|Chasing pleasure invites trouble.|Uneasy deliberation gives way to joy when a difficulty is checked.|Trust placed in what undermines you carries danger.|Joy draws one along.
The king enters the temple. A great crossing and steady purpose are favorable.|Wind scatters ripples across water. If people drift apart, recall why they came together.|A strong horse brings rescue.|In dispersal, hurry to a support.|Let self-concern disperse.|Disperse small factions. A larger gathering emerges unexpectedly.|A great proclamation spreads like sweat. The king releases his stores.|Move far from bloodshed and harm.
Limits bring success. Bitter restraint cannot last.|A lake has banks. Try a workable daily limit and adjust it after seeing the effects.|Staying inside the courtyard brings no blame.|Staying behind the outer gate misses the moment.|A lack of limits brings lament.|Comfortable limits open the way.|Willing restraint brings recognition.|Harsh limits fail even when regret fades.
Trust reaches even pigs and fish. A great crossing and constancy are favorable.|Wind stirs the lake. Which actions let someone verify a promise you made?|Preparation helps. Divided attention unsettles.|A crane calls in shade and its young respond. A good cup is shared.|Meeting a rival brings drumming, silence, tears and song.|The moon nears fullness. A paired horse goes missing.|Trust binds people together.|A call rises to heaven, yet persisting in display is risky.
Attend to small matters. A passing bird leaves a call. Stay low.|Correct a small deviation before deciding whether a larger response is needed.|The bird flies into danger.|Passing one elder, one meets another. A minister stands in for the ruler.|Insufficient caution invites an attack from behind.|Meet the occasion without overshooting. Advance carefully.|Dense clouds withhold rain. A lord hunts at a cave.|Overshooting the meeting, a bird is caught in a net.
Small matters can succeed. Initial order can end in confusion.|Water rests above fire. After completion, who will handle the handover, maintenance and review?|Brake the wheel. A wet tail brings no blame.|A lost carriage curtain returns in seven days.|A royal campaign takes three years. Choose capable people.|Keep cloth ready for leaks and stay alert all day.|The western neighbor’s modest offering receives more blessing than a slaughtered ox.|A wet head signals danger.
A young fox nearly crosses but wets its tail. The passage remains incomplete.|Look at the last unfinished step. Does it require more time or help?|The wet tail brings regret.|Holding the wheel back favors steady progress.|Advancing too soon is dangerous. Prepare for the great crossing.|Three years of determined effort bring a royal reward.|A person of integrity shines with trust.|There is trust over shared wine. Excess that wets the head loses its measure.`.split('\n')
 Yi.hexagrams.forEach((h,i)=>{
  const [judgment,advice,...readings]=passages[i].split('|')
  meanings[h.text]=judgment
  meanings[h.advice]=advice
  Yao[h.num].forEach((s,k)=>{meanings[s]='Line '+(k+1)+' · '+(h.lines[k]?'Yang':'Yin')+' — '+readings[k]})
 })

 const lessons=[
  ['Words, images and meaning in early Xuanxue','Read the Book of Changes with Wang Bi and consider the distance between a symbol and its interpretation.',
   'Can an image say everything?', 'A friend who has moved away sends a photo of an empty chair. You recognize the chair. Does your friend miss home, remember a relative or want you to save a seat? This puzzle mattered to Wei and Jin thinkers. How much of a thought can words and images carry?',
   'Wang Bi’s approach','In reading the Laozi, Zhuangzi and Book of Changes, scholars asked about the roots of things and how to understand a classic. Wang Bi’s essay on images links words, images and meaning. Words guide us to the hexagram image, and the image points to a meaning. Once we grasp it, we can loosen our attachment to that particular picture.',
   'The dragon in Qian','Qian’s dragon sometimes hides and sometimes flies. Power alone cannot explain both. Compare these lines for what they say about timing and identify the words that support your interpretation. What would you gain or lose by replacing the dragon with a tree taking root and flowering?',
   'Wang Bi · Clarifying Images','Stanford Encyclopedia of Philosophy · Neo-Daoism','Stanford Encyclopedia of Philosophy · Chinese Philosophy of Change'],
  ['If every plank changes, is it the same ship?','Explore the Ship of Theseus and the difference between resemblance and identity.',
   'Two ships','A wooden ship returns for annual repairs. Over many years every plank is replaced. The vessel keeps its name, route and repair history. A second builder restores the discarded planks and reassembles them in the original order. When both vessels dock, which is the original ship?',
   'What does “the same” mean?','Two newly minted coins might have identical shapes, patterns and materials. Returning the very coin you borrowed yesterday is a stronger claim. Philosophers call this numerical identity. If both ships were identical to the original, transitivity would make them one and the same. Yet there they sit in separate berths.',
   'State your criterion','Material continuity points to the rebuilt ship. Continuity of use favors the one that kept sailing. Would ten years in a warehouse change your answer? Now imagine a band whose members gradually change. Each time you change your answer, state which criterion changed.',
   'Stanford Encyclopedia of Philosophy · Identity Over Time','Stanford Encyclopedia of Philosophy · Metaphysics'],
  ['Natural theology and revelation','The same sky inspires different arguments. Examine the reasons behind each step.',
   'From the sky to order','Someone notices patterns in the Sun and Moon and infers a designer. Natural theology asks whether that inference works, using ordinary observation, reasoning and reflection. People with different beliefs can examine together how reliable the observations are and what conditions would support a design hypothesis.',
   'What role does scripture play?','In many theistic traditions, revelation means God making himself known. Some theologians call the order visible throughout nature general revelation. Special revelation may involve specific historical events, prophets or scripture. Natural theology describes a method of inquiry. General revelation describes how God becomes known. Both can point to the same night sky.',
   'How far does the argument go?','Separate three claims. The heavens follow describable patterns. A deliberate design explains those patterns well. The designer is the God of a specific scripture. The second claim requires comparison with alternatives and the third needs reasons to accept that text’s authority. More precise measurements of longitude have little bearing on these additional steps.',
   'Stanford Encyclopedia of Philosophy · Natural Theology and Natural Religion','Stanford Encyclopedia of Philosophy · Divine Revelation'],
  ['Theodicy and innocent suffering','Use the free-will defense to explore the difference between a logical possibility and an actual explanation.',
   'What premises are involved?','If God knows everything, has unlimited power and is perfectly good, why allow innocent suffering? This question often assumes that a good being able to prevent suffering will do so unless there is sufficient reason. Debates about what counts as sufficient are central to theodicy and concern a particular conception of God.',
   'How much does freedom explain?','If a promise can genuinely be kept, perhaps it must also be possible to break it. Freedom might explain some human harm. Yet a person stopped just before hurting another still made a choice. Why must free choice be accompanied by such serious consequences? What about earthquake damage?',
   'Defense and theodicy','A logical defense offers a possible way to reconcile a good God with suffering. Theodicy seeks God’s actual reasons. Even if the formal contradiction disappears, we can ask how the extent and distribution of suffering affect belief. A possible reason cannot settle what a painful experience means for a grieving friend.',
   'Stanford Encyclopedia of Philosophy · The Problem of Evil','Internet Encyclopedia of Philosophy · The Logical Problem of Evil'],
  ['From Taiji to the eight trigrams','Draw Zhen and Gen from the bottom up, then locate both on the Later Heaven diagram.',
   'From a line to eight patterns','The Great Commentary links Taiji, the two modes, four images and eight trigrams. Start with a solid line for yang or a broken line for yin. The first level offers two possibilities, a second makes four, and a third makes eight. This drawing exercise leaves room for the many philosophical interpretations of Taiji.',
   'One yang and two yin','Draw a solid line at the bottom and two broken lines above. This is Zhen ☳, thunder. Move the solid line to the top for Gen ☶, mountain, or to the middle for Kan ☵, water. The counts are identical. Placement distinguishes the images.',
   'Read the directions','Here the Later Heaven arrangement has south above, north below, east left and west right. Find Li above and Kan below, then Zhen at left and Gen at lower left. When comparing diagrams, align north and south and check whether both use Earlier or Later Heaven. Pattern, image and direction can be checked separately.',
   'Zhou Yi Zheng Yi · Great Commentary I, 7.11','Zhou Yi Zheng Yi · Discussion of the Trigrams, 9.5','Stanford Encyclopedia of Philosophy · Chinese Philosophy of Change'],
  ['Three coins, from Peace to Rising','Redraw two hexagrams from six numbers and trace how the first nine changes the lower trigram.',
   'Agree on a score','Give each coin a side worth 2 and another worth 3. Add the three coins for each line. Possible totals are 6 (old yin), 7 (young yang), 8 (young yin) and 9 (old yang). Three fair, independent coins have eight equally likely combinations, giving the four totals probabilities of 1/8, 3/8, 3/8 and 1/8 respectively.',
   'Draw from the bottom','Suppose you cast 9, 7, 7, 8, 8, 8. The first three values are odd, forming the three yang lines of Qian below. The final three are even, forming Kun above. Lines are drawn upward, while the name gives the upper image first. Earth over Heaven is Peace, hexagram 11.',
   'Reverse only moving lines','Six turns yin to yang, nine turns yang to yin, and seven and eight hold. Only the first nine changes here. The lower trigram becomes Xun, with a broken line below two solid ones. Kun remains above. Earth over Wind gives Rising, hexagram 46. Compare the linked roots in Peace with wood growing in earth in Rising. What could turn a shared beginning into sustained growth?',
   'Columbia University · Three-coin method','Book of Changes · Peace','Book of Changes · Rising'],
  ['Which house holds the Sun around the equinox?','Compare two Beijing charts fifteen minutes apart to distinguish signs, the Ascendant and whole-sign houses.',
   'Locate zero longitude','The tropical zodiac starts Aries at the March equinox, longitude 0°. Each sign covers 30°. Pisces extends from 330° up to 360°. The astronomical constellations with the same names have unequal boundaries, a distinction worth remembering when reading sky maps.',
   'Move from 11:00 to 11:15','The Hong Kong Observatory gives the 2024 March equinox as 20 March at 11:06 (UTC+8). Set Beijing for 11:00 and then 11:15 that day. The geocentric Sun moves from Pisces 29°59′ to Aries 00°00′. The display stops at arcminutes, so the second result lies less than one arcminute inside Aries.',
   'Why does the house change?','The Ascendant is where the ecliptic meets the eastern horizon. Both charts have Cancer rising. In whole-sign houses Cancer fills house 1, Leo house 2, Pisces house 9 and Aries house 10. The Sun changes houses when it enters Aries. Another city has a different horizon and may place the Sun elsewhere at the same moment.',
   'Hong Kong Observatory Almanac 2024 · March','Swiss Ephemeris · Tropical zodiac and whole-sign houses','Astronomy Engine · Geocentric vectors and ecliptic coordinates'],
  ['Calculating the orb of a Sun–Moon square','Cross 0° Aries to measure the shorter arc between the Sun and Moon and its distance from a right angle.',
   'Use one circle','Set Beijing to 25 December 1990 at 10:00 (UTC+8). The Sun is near Capricorn 3°00′ and the Moon near Aries 2°21′. These angles start from their respective signs. Add 270° to the Sun’s position to reach 273°00′. The Moon’s Aries position already starts at zero.',
   'Measure the shorter arc','Subtract 2°21′ from 273°00′ to obtain 270°39′. This exceeds a semicircle, so subtract it from 360° to get 89°21′. That falls 39 arcminutes short of a 90° square. With 60 arcminutes in a degree, the orb is about 0.65°. The software uses unrounded longitudes, so the last digit may vary.',
   'How close is close enough?','This site allows 8° either side of a conjunction or opposition, 6° for a square or trine and 4° for a sextile. Here 0.65° qualifies as a square. Other systems may use different orbs. For reflection, compare a time when intention and emotion diverged with one when they agreed. What changed?',
   'Nicholas Campion · Natal aspects','Astronomy Engine · Ecliptic longitude'],
  ['Which pillars change at the Start of Spring?','Compare two charts for the same date to distinguish lunar dates from year and month pillar boundaries.',
   'Align the time zones','Choose Beijing on 4 February 2024 at 16:26 and 16:28. The Hong Kong Observatory lists Start of Spring at 16:27. Both cities used UTC+8. This site uses the calculated instant of the term. If your birth time is rounded to a minute at a boundary, keep both charts for comparison.',
   'Why do two pillars change?','The first chart reads Gui-Mao, Yi-Chou, Wu-Xu, Geng-Shen. The second reads Jia-Chen, Bing-Yin, Wu-Xu, Geng-Shen. Start of Spring opens both the year pillar and the Yin month. Both times fall within the Shen hour on the same day, so the last two pillars hold.',
   'Why is the lunar month unchanged?','Both charts fall on day 25 of lunar month 12. Lunar New Year fell on 10 February, several days later. Rain Water follows Start of Spring but is a principal term, so the month stays Bing-Yin. The next sectional term, Awakening of Insects, begins Ding-Mao. Compare boundary rules when results differ.',
   'Hong Kong Observatory Almanac 2024 · February','Hong Kong Observatory · Which year is it?','6tail · Year and month stems and branches'],
  ['Ten Gods and hidden stems for Jia Wood','Use a Jia-Zi day to identify Seven Killings, Indirect Wealth and Direct Wealth from the phases and polarity.',
   'Choose the reference','At 10:00 on 25 December 1990 in Beijing (UTC+8), the pillars are Geng-Wu, Wu-Zi, Jia-Zi and Ji-Si. The day stem Jia is the Day Master, yang Wood. Each Ten Gods label describes a stem relative to the Day Master. A different Day Master can change the label.',
   'Check phase, then polarity','Geng is yang Metal. Metal checks Wood and both Geng and Jia are yang, giving Seven Killings. Yin Metal Xin would give Direct Officer. Wood checks Earth, so the month stem Wu and hour stem Ji are both wealth relations. Yang Earth Wu gives Indirect Wealth and yin Earth Ji gives Direct Wealth. These labels alone cannot establish the source or amount of income.',
   'Unpack a branch','The hour branch Si belongs to Fire and contains Bing, Geng and Wu. Jia Wood nourishes Bing Fire and both are yang, giving Eating God. Geng and Wu retain their earlier labels. The chart counts only the main phases of four stems and four branches. Hidden stems appear separately. Frequency alone does not measure strength.',
   '6tail · Ten Gods and hidden stems','6tail · Four Pillars and five phases'],
  ['Yang Dun 1 on a Jia-Zi day after the winter solstice','Trace the solar term and cycle leaders to locate Tian Peng as chief and Rest as envoy.',
   'Set the formation','Use Beijing local clock time on 25 December 1990 at 10:00, after Winter Solstice and before Minor Cold. The rotating Chai Bu method uses yang after Winter Solstice. Jia-Zi starts the five-day period and belongs to the upper period. The three Winter Solstice formations are 1, 7 and 4, giving Yang Dun 1.',
   'Place nine stems on the earth plate','From Kan 1 through palace 9, place Wu, Ji, Geng, Xin, Ren, Gui, Ding, Bing and Yi. Wu is in Kan 1 and Ji in Kun 2. Count back five double hours from Ji-Si to Jia-Zi. Jia-Zi hides in Wu, so take Kan 1’s native star Tian Peng as chief and Rest as envoy.',
   'Follow the two routes','The chief follows the hour stem Ji to Kun 2, carrying Wu. The envoy counts elapsed double hours from Jia-Zi in palace 1 through Yi-Chou, Bing-Yin, Ding-Mao and Wu-Chen to Ji-Si in palace 6. Check for Tian Peng and the Chief spirit in Kun 2 and Rest in Qian 6.',
   'Dun Jia Yan Yi, Vol. 1 · Hourly Qi Men','Dun Jia Yan Yi, Vol. 3 · Chart layout','Huiding · Si hour on 25 December 1990'],
  ['Why Tian Qin follows Tian Rui in Yin Dun 4','Explore the center stem, two stars sharing a palace and the reverse order of the eight spirits.',
   'Find the five-day leader','Set Beijing to 5 October 2002 at 07:30, between Autumn Equinox and Cold Dew. The day is Bing-Wu and the hour Ren-Chen. Two days back is Jia-Chen, the five-day leader. Chen belongs to the lower period. The three Autumn Equinox formations are Yin Dun 7, 1 and 4. Start Wu in Xun 4 and count backward, placing Ji in 3, Geng in 2, Xin in 1 and Ren in 9.',
   'Why Li 9 has two heaven stems','Ren-Chen belongs to the Jia-Shen cycle, which hides in Geng. Geng is in Kun 2, home to Tian Rui and the Death door. The hour stem Ren brings Tian Rui and Geng to Li 9. Here palace 5 lodges in Kun 2, so Tian Qin and Yi accompany Tian Rui. Li 9 shows both Geng and Yi, while the center still displays its original earth stem Yi.',
   'Check the door and spirits','Eight double hours separate Jia-Shen and Ren-Chen. Count backward eight places from palace 2 to find the Death door in Zhen 3. The spirits run counterclockwise from Chief in Li 9 to Serpent in Xun 4 and Moon in Zhen 3. Check the center placement rule and yin direction when comparing systems.',
   'Dun Jia Yan Yi, Vol. 3 · Palaces and spirits','Astronomical Computation of the Lunar Calendar · Formation and placement rules']
 ]
 Study.forEach((item,i)=>{
  meanings[item.category+'　·　'+item.summary]=(dict[item.category]||'BaZi')+' · '+lessons[i][1]
  const keys=[item.title,item.summary,...item.sections.flat(),...item.sources.map(s=>s[0])]
  keys.forEach((key,j)=>{meanings[key]=lessons[i][j]})
 })
 GXLocale.addExact(meanings)
})()
