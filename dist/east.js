/*
 * Eastern calendar adapter for 6tail/lunar-javascript.
 * Year/month use the instant of the term, while day/time use wall time.
 * Conventions: https://6tail.cn/calendar/lunar.bazi.html
 * Qimen: 遁甲演义 卷一、卷三 / 古今图书集成 艺术典 卷七百八.
 * Modern table comparison: https://lhttjdr.github.io/calendar/docs/folk/qimen
 */
(() => {
  'use strict';
  const mod = (x, n) => ((x % n) + n) % n;
  const stems = '甲乙丙丁戊己庚辛壬癸';
  const branches = '子丑寅卯辰巳午未申酉戌亥';
  const cycle = Array.from({ length: 60 }, (_, i) => stems[i % 10] + branches[i % 12]);
  const tenGods = ['比肩','劫财','食神','伤官','偏财','正财','七杀','正官','偏印','正印'];

  function relation(day, other) {
    const a = stems.indexOf(day), b = stems.indexOf(other);
    const difference = mod((b >> 1) - (a >> 1), 5);
    return tenGods[2 * difference + ((a ^ b) & 1)];
  }

  function bazi(date, time, utcMillis, lateZi = true) {
    const ms = Number(utcMillis);
    const local = new Date(date + 'T' + time + 'Z');
    if (!Number.isFinite(ms) || !Number.isFinite(local.getTime()) ||
        local.toISOString().slice(0, 10) !== date || !/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(time)) {
      throw new RangeError('日期或时间无效，请检查输入。');
    }
    // UTC fields of the shifted date are fixed UTC+8, independent of device DST.
    const cn = new Date(ms + 8 * 3600000);
    const lunarAt = d => globalThis.Solar.fromYmdHms(d.getUTCFullYear(), d.getUTCMonth() + 1,
      d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()).getLunar();
    const localLunar = lunarAt(local);
    const cnLunar = local.getTime() === cn.getTime() ? localLunar : lunarAt(cn);
    const prev = cnLunar.getPrevJieQi(false), next = cnLunar.getNextJieQi(false);
    const cnChart = cnLunar.getEightChar(), localChart = localLunar.getEightChar();
    localChart.setSect(lateZi ? 1 : 2);
    const dayMaster = localChart.getDayGan();
    const counts = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
    const pillars = ['Year', 'Month', 'Day', 'Time'].map((key, i) => {
      const chart = i < 2 ? cnChart : localChart;
      const get = (attr = '') => chart['get' + key + attr]();
      const gz = get(), elements = get('WuXing'), hidden = get('HideGan');
      for (const element of elements) counts[element]++;
      return {
        gz, elements, god: i === 2 ? '日主' : relation(dayMaster, gz[0]),
        hidden: hidden.join(''), hiddenGods: hidden.map(h => relation(dayMaster, h)),
        nayin: get('NaYin'), void: get('XunKong')
      };
    });
    return {
      pillars, dayMaster, counts, lunar: localLunar.toString(),
      zodiac: '鼠牛虎兔龙蛇马羊猴鸡狗猪'[branches.indexOf(pillars[0].gz[1])],
      term: prev.getName(), termStart: prev.getSolar().toYmdHms(),
      nextTerm: next.getName(), nextStart: next.getSolar().toYmdHms()
    };
  }

  // 起局用拆补法。正数为阳遁，负数为阴遁。每组三位依次为上、中、下元。
  const juTable = {
    冬至:174, 小寒:285, 大寒:396, 立春:852, 雨水:963, 惊蛰:174,
    春分:396, 清明:417, 谷雨:528, 立夏:417, 小满:528, 芒种:639,
    夏至:-936, 小暑:-825, 大暑:-714, 立秋:-258, 处暑:-147, 白露:-936,
    秋分:-714, 寒露:-693, 霜降:-582, 立冬:-693, 小雪:-582, 大雪:-471
  };
  const order = [4, 9, 2, 3, 5, 7, 8, 1, 6]; // 南上北下
  const ring = [1, 8, 3, 4, 9, 2, 7, 6];
  const host = n => n === 5 ? 2 : n;
  const position = n => ring.indexOf(host(n));
  const directions = ['','正北','西南','正东','东南','中央','西北','正西','东北','正南'];
  const stars = ['','天蓬','天芮','天冲','天辅','天禽','天心','天柱','天任','天英'];
  const doors = ['','休门','死门','伤门','杜门','','开门','惊门','生门','景门'];
  const spirits = ['值符','螣蛇','太阴','六合','白虎','玄武','九地','九天'];
  const instruments = '戊己庚辛壬癸丁丙乙';

  function qimen(date, time, utcMillis, lateZi = true) {
    const chart = bazi(date, time, utcMillis, lateZi);
    const day = cycle.indexOf(chart.pillars[2].gz);
    const hour = cycle.indexOf(chart.pillars[3].gz);
    const fuTou = cycle[day - day % 5];
    // 六十日中，甲子起，每五日为一元，三元轮转。
    const index = Math.floor(day / 5) % 3;
    const table = juTable[chart.term], turn = Math.sign(table);
    const ju = turn * Number(String(Math.abs(table))[index]);
    const earth = [];
    const fly = (start, delta) => 1 + mod(start - 1 + turn * delta, 9);
    for (let i = 0; i < 9; i++) earth[fly(Math.abs(ju), i)] = instruments[i];

    const elapsed = hour % 10;
    const hiddenStem = instruments[Math.floor(hour / 10)];
    const xun = cycle[hour - elapsed] + hiddenStem;
    const base = earth.indexOf(hiddenStem);
    // 值符随时干，六甲时用旬首所遁之仪。值使从本宫起，逢五寄坤而不改计数。
    const chiefRaw = earth.indexOf(elapsed === 0 ? hiddenStem : stems[elapsed]);
    const envoyRaw = fly(base, elapsed);
    const chiefNum = host(chiefRaw), envoyNum = host(envoyRaw);
    const starShift = position(chiefNum) - position(base);
    const doorShift = position(envoyNum) - position(base);

    const palaces = order.map(num => {
      const info = { num, name: ' 坎坤震巽中乾兑艮离'[num], direction: directions[num], earth: earth[num] };
      if (num === 5) return { ...info, sky: '', star: '', door: '', spirit: '' };
      const n = position(num), starHome = ring[mod(n - starShift, 8)];
      const doorHome = ring[mod(n - doorShift, 8)];
      return {
        ...info,
        sky: earth[starHome] + (starHome === 2 ? earth[5] : ''),
        star: starHome === 2 ? '天芮禽' : stars[starHome],
        door: doors[doorHome],
        spirit: spirits[mod((n - position(chiefNum)) * turn, 8)]
      };
    });

    return {
      ...chart, ju, yuan: '上中下'[index] + '元', fuTou, xun, chief: stars[base], envoy: doors[host(base)],
      chiefNum, envoyNum, chiefRaw, envoyRaw, xunNum: base, palaces,
      void: chart.pillars[3].void, horse: '寅亥申巳'[hour % 4]
    };
  }
  globalThis.East = Object.freeze({ bazi, qimen });
})();
