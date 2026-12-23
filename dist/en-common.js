'use strict'
;(()=>{
 const {pairs,add}=GXLocale
 const stems=[...'甲乙丙丁戊己庚辛壬癸'],branches=[...'子丑寅卯辰巳午未申酉戌亥']
 const stemNames='Jia Yi Bing Ding Wu Ji Geng Xin Ren Gui'.split(' ')
 const branchNames='Zi Chou Yin Mao Chen Si Wu Wei Shen You Xu Hai'.split(' ')
 pairs(stems,stemNames);pairs(branches,branchNames)
 pairs([...'木火土金水'],['Wood','Fire','Earth','Metal','Water'])
 pairs('比肩 劫财 食神 伤官 偏财 正财 七杀 正官 偏印 正印'.split(' '),['Peer','Rob Wealth','Eating God','Hurting Officer','Indirect Wealth','Direct Wealth','Seven Killings','Direct Officer','Indirect Resource','Direct Resource'])
 pairs('白羊座 金牛座 双子座 巨蟹座 狮子座 处女座 天秤座 天蝎座 射手座 摩羯座 水瓶座 双鱼座'.split(' '),'Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(' '))
 pairs('太阳 月亮 水星 金星 火星 木星 土星 天王星 海王星 冥王星 上升 天顶'.split(' '),'Sun Moon Mercury Venus Mars Jupiter Saturn Uranus Neptune Pluto Ascendant Midheaven'.split(' '))
 pairs('合相 六合 刑相 拱相 对冲'.split(' '),'conjunction sextile square trine opposition'.split(' '))
 pairs('新月 娥眉月 上弦月 盈凸月 满月 亏凸月 下弦月 残月'.split(' '),['New Moon','Waxing Crescent','First Quarter','Waxing Gibbous','Full Moon','Waning Gibbous','Last Quarter','Waning Crescent'])
 pairs('立春 雨水 惊蛰 春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至 小寒 大寒'.split(' '),['Start of Spring','Rain Water','Awakening of Insects','Spring Equinox','Clear and Bright','Grain Rain','Start of Summer','Grain Buds','Grain in Ear','Summer Solstice','Minor Heat','Major Heat','Start of Autumn','End of Heat','White Dew','Autumn Equinox','Cold Dew','Frost Descent','Start of Winter','Minor Snow','Major Snow','Winter Solstice','Minor Cold','Major Cold'])
 pairs(Array.from({length:60},(_,i)=>stems[i%10]+branches[i%12]),Array.from({length:60},(_,i)=>stemNames[i%10]+'-'+branchNames[i%12]))
 const lunarMonth=['正','二','三','四','五','六','七','八','九','十','冬','腊']
 const lunarDay='初一 初二 初三 初四 初五 初六 初七 初八 初九 初十 十一 十二 十三 十四 十五 十六 十七 十八 十九 二十 廿一 廿二 廿三 廿四 廿五 廿六 廿七 廿八 廿九 三十'.split(' ')
 const dates=[[/(\d{4})年(\d+)月(\d+)日　星期([日一二三四五六])/g,(_,y,m,d,n)=>['Sun','Mon','Tue','Wed','Thu','Fri','Sat']['日一二三四五六'.indexOf(n)]+', '+d+' '+('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[+m-1])+' '+y],
 [/(闰?)([正二三四五六七八九十冬腊])月([初十廿二三][一二三四五六七八九十])/g,(s,l,m,d)=>lunarDay.includes(d)?' '+(l?'Leap ':'')+'Month '+(lunarMonth.indexOf(m)+1)+', Day '+(lunarDay.indexOf(d)+1):s],
 [/第\s*(\d+)\s*宫/g,'House $1'],[/(\d{4})\s*年起/g,'from $1'],[/(\d{4})\s*年/g,'$1 '],
 [/([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])年/g,'$1 Year ']]
 add({
 '观星阁':'Star Pavilion','首页':'Home','星盘与易学':'Astrology & the I Ching','六类工具':'Divination tools','曜石金轮 · 黑金星仪':'Onyx · Celestial Orrery','黑金星仪':'Celestial Orrery','星仪控制':'Orrery controls',
 '梅花易数':'Plum Blossom','六爻':'Six Lines','星盘':'Birth Chart','占星骰子':'Astro Dice','塔罗牌':'Tarot','奇门遁甲':'Qi Men','八字排盘':'BaZi','八字命理':'BaZi','联合解盘':'Combined Reading','我的记录':'My Readings','太极八卦':'Eight Trigrams','十二星座':'Zodiac Signs','六十四卦':'64 Hexagrams','玄学典藏':'The Library','主要导航':'Main navigation','菜单':'Menu','浏览全部':'Explore all','关闭':'Close','取消':'Cancel','播放配乐':'Play music','关闭配乐':'Mute music','浏览器未能播放配乐。':'Music playback is unavailable in this browser.',
 '查看今日天象':'View today’s sky','今日天象':'Today’s Sky','月相日历':'Moon Calendar','接下来的主要月相':'Upcoming lunar phases','照明比例':'Illumination','农历':'Lunar calendar · ','地心视黄经 · 回归黄道。月相按日月黄经差划分为八个区间，图示采用北半球常见朝向。':'Apparent geocentric longitudes in the tropical zodiac. Eight phases follow the Sun–Moon longitude difference. The illustration uses a Northern Hemisphere view.','按设备时区':'Times in','显示。':'.',
 '旋转黑金星仪':'Rotate the orrery','放大星仪':'Zoom in','缩小星仪':'Zoom out','星仪复位':'Reset view','暂停自转':'Pause rotation','继续自转':'Resume rotation','全屏观赏':'Fullscreen','退出观赏':'Exit fullscreen',
 '仅保存在当前浏览器。清除网站数据或更换设备后无法恢复。':'Readings stay in this browser. Clearing site data or changing devices removes access.','还没有记录':'No saved readings yet','完成排盘或起卦后，点选「保存记录」即可在这里查看。':'Choose “Save reading” after a reading to keep it here.','探索工具':'Explore tools','查看':'Open','删除':'Delete','保存于':'Saved','保存记录':'Save reading','已保存':'Saved','记录已保存在本机':'Reading saved on this device','删除这条记录？':'Delete this reading?','删除后无法恢复。':'This cannot be undone.','确认删除':'Delete reading','浏览器未允许本地保存或存储已满。':'Local storage is blocked or full.',
 '打印':'Print','重新起卦':'Cast again','重新抽牌':'Draw again','重新投掷':'Roll again','修改资料':'Edit details','计算方法与资料来源':'Methods and sources','传统文化研习与自我探索':'Cultural traditions & self-reflection','象征解读无法保证预测未来。':'Symbolic readings cannot reliably predict the future. ',
 '观星阁提供梅花易数、六爻、星盘、占星骰子、塔罗牌、奇门遁甲。可结合四柱八字与本命星盘，逐条查看解读依据。':'Explore six traditional divination tools at Star Pavilion and compare BaZi with your birth chart, with references for each reading.',
 '火象':'Fire','土象':'Earth','风象':'Air','水象':'Water','基本模式':'Cardinal','固定模式':'Fixed','变动模式':'Mutable','传统守护星':'Traditional ruler','太阳落在':'Sun in','月亮落在':'Moon in','上升落在':'Ascendant in',' 至 ':' to ','上升点':'Ascendant','逆行':'Retrograde','容许度':'Orb','八字':'BaZi','示例':'Example','选填':'Optional'
 },dates)
 GXLocale.observe()
})()

GXLocale.add({
 '轻触牌组洗牌':'Shuffle the deck','此刻，你想问什么？':'What is on your mind?', '放大查看':'Enlarge '
})
