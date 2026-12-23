// 观星阁 · 山中听泉. Original, unmetered D pentatonic miniature.
// All sound is synthesized after the listener presses play.
(() => {
  'use strict';
  if (typeof window === 'undefined') return;
  const doc = window.document;
  let session = null;

  // [seconds, MIDI pitch, strength, optional flute duration, optional slide in cents]
  // Phrases breathe independently; overlapping endings are intentionally sparse.
  const phrases = [
    [17.8, [
      [0,50,.88], [1.42,57,.58], [2.31,62,.66], [4.78,64,.46,0,-61],
      [6.42,66,.74,3.26,-34], [7.60,54,.43], [10.1,64,.58,1.45],
      [11.91,57,.46], [13.32,62,.58,0,-27]
    ]],
    [21.2, [
      [0,47,.65], [.93,54,.43], [2.81,59,.55], [3.44,62,.52],
      [4.75,69,.67,2.43,-46], [7.33,66,.56,2.85], [8.87,57,.39],
      [12.23,64,.57], [12.97,62,.54], [14.8,59,.58,0,-85], [16.82,54,.43]
    ]],
    [18.6, [
      [0,52,.73], [1.91,59,.52], [2.58,64,.66,0,-36], [5.52,66,.41],
      [6.27,69,.48], [8.88,71,.48,1.7,-48], [10.65,69,.55,3.33],
      [11.12,50,.59], [12.19,57,.47], [15.31,62,.47]
    ]],
    [23.4, [
      [0,45,.7], [.76,52,.47], [3.12,64,.66,3.21,-29], [4.33,57,.46],
      [6.62,62,.5,2.91], [10.57,66,.55], [11.28,64,.41,0,-43],
      [13.18,59,.48], [14.23,57,.43], [16.84,50,.74], [17.1,62,.33]
    ]]
  ];

  function stage(ctx) {
    const now = ctx.currentTime;
    function gain(level, dest) {
      const g = ctx.createGain();
      g.gain.value = level;
      g.connect(dest);
      return g;
    }
    function filter(type, hz, q, dest) {
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.value = hz;
      f.Q.value = q;
      f.connect(dest);
      return f;
    }
    function place(pan, dest) {
      if (!ctx.createStereoPanner) return dest;
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      p.connect(dest);
      return p;
    }
    function buffer(seconds, channels, sample) {
      const rate = ctx.sampleRate;
      const b = ctx.createBuffer(channels, Math.ceil(rate * seconds), rate);
      for (let c = 0; c < channels; c++) {
        const data = b.getChannelData(c);
        for (let i = 0; i < data.length; i++) data[i] = sample(i / rate);
      }
      return b;
    }
    function mod(param, hz, depth) {
      const osc = ctx.createOscillator();
      osc.frequency.value = hz;
      osc.connect(gain(depth, param));
      osc.start();
    }
    const random = () => 2 * Math.random() - 1;
    const master = gain(0, ctx.destination);
    master.gain.setValueAtTime(0, now);
    master.gain.linearRampToValueAtTime(.235, now + .45);
    const dry = filter('lowpass', 4900, .55, master);

    // A short pre-delay opens into a diffuse stereo tail. A darker wet
    // signal keeps the foreground plucks clear without a repeating echo.
    const space = ctx.createConvolver();
    space.buffer = buffer(2.9, 2, t => t < .037 ? 0 :
      random() * Math.min(1, (t - .037) * 28) * Math.exp(-2.47 * t));
    space.connect(filter('lowpass', 2350, .5, gain(.31, master)));
    dry.connect(space);

    const air = buffer(6.37, 1, random);
    function noise(t, length, dest) {
      const source = ctx.createBufferSource();
      source.buffer = air;
      source.loop = !length;
      source.connect(dest);
      source.start(t, Math.random() * (air.duration - (length || 0) - .1));
      if (length) source.stop(t + length);
    }
    for (const side of [-1, 1]) {
      const wind = gain(.15, place(.68 * side, master));
      mod(wind.gain, side < 0 ? .047 : .033, .065);
      const low = filter('lowpass', 395, .6, wind);
      mod(low.frequency, side < 0 ? .023 : .039, 113);
      noise(now, 0, filter('highpass', 112, .58, low));
    }

    const string = place(-.22, dry);
    const flute = place(.25, dry);
    // Each vibrating mode loses energy at its own rate. The pluck gives
    // way to a cleaner fundamental; for the flute, vibrato blooms slowly.
    function play(t, midi, power, breath = 0, slide = 0) {
      const pitch = 440 * 2 ** ((midi - 69) / 12);
      const length = breath || 5.9;
      const level = power * (breath ? .23 : .405) * (1 + random() * .035);
      const bus = breath ? flute : string;
      const weights = breath ? [1,.16,.073,.019] : [1,.44,.21,.106,.071,.048,.024];
      const touch = gain(0, bus);
      const hiss = filter('bandpass', breath ? 1640 : 1130, .85, touch);
      const hissEnd = breath || .105;
      touch.gain.setValueAtTime(0,t);
      touch.gain.linearRampToValueAtTime(level * (breath ? .39 : .31), t + (breath ? .09 : .004));
      if (breath) touch.gain.linearRampToValueAtTime(level * .16, t + breath * .79);
      touch.gain.exponentialRampToValueAtTime(.00002, t + hissEnd);
      noise(t, hissEnd, hiss);

      let vibrato;
      if (breath) {
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 4.55 + random() * .25;
        vibrato = ctx.createGain();
        vibrato.gain.setValueAtTime(0, t);
        vibrato.gain.linearRampToValueAtTime(8.4, t + breath * .7);
        lfo.connect(vibrato);
        lfo.start(t);
        lfo.stop(t + breath);
      }
      weights.forEach((weight, i) => {
        const osc = ctx.createOscillator();
        const envelope = gain(0, bus);
        const volume = envelope.gain;
        const amplitude = level * weight;
        const duration = breath || length / (1 + i * .56);
        osc.frequency.value = pitch * (i+1) * (breath ? 1 : 1 + .000084 * i*i);
        osc.detune.setValueAtTime(slide || (breath ? -13 : 6), t);
        osc.detune.setTargetAtTime(0, t + (slide ? .075 : 0), slide ? .115 : .037);
        volume.setValueAtTime(0, t);
        if (breath) {
          vibrato.connect(osc.detune);
          osc.detune.setValueAtTime(0, t + duration * .62);
          osc.detune.linearRampToValueAtTime(-11, t + duration);
          volume.linearRampToValueAtTime(amplitude * .72, t + .18);
          volume.linearRampToValueAtTime(amplitude, t + duration * .47);
          volume.linearRampToValueAtTime(amplitude * .77, t + duration * .76);
          volume.linearRampToValueAtTime(0, t + duration);
        } else {
          volume.linearRampToValueAtTime(amplitude, t + .009 - .0008*i);
          volume.exponentialRampToValueAtTime(amplitude * .30, t + duration * .13);
          volume.exponentialRampToValueAtTime(.000015, t + duration);
        }
        osc.connect(envelope);
        osc.start(t);
        osc.stop(t + duration + .01);
      });
    }
    let phrase = 0, index = 0, start = ctx.currentTime + .14;
    function schedule() {
      const time = ctx.currentTime;
      while (true) {
        const [span, notes] = phrases[phrase];
        const [at, ...note] = notes[index];
        if (start + at > time + 1.5) break;
        // Never pile up missed notes after a long main-thread pause.
        if (start + at >= time) play(start + at, ...note);
        if (++index === notes.length) {
          index = 0;
          phrase = (phrase + 1) % phrases.length;
          start += span;
        }
      }
    }
    return {master, schedule};
  }

  function announce() {
    if (doc?.dispatchEvent && typeof window.Event === 'function')
      doc.dispatchEvent(new window.Event('gx-sound'));
  }
  const isPlaying = () => !!session?.stage && !doc?.hidden && session.ctx.state === 'running';
  function close(ctx) {
    try { ctx.close().catch(() => {}); } catch { /* Already closed. */ }
  }
  function stop() {
    const s = session;
    if (!s) return;
    session = null;
    clearInterval(s.timer);
    doc?.removeEventListener('visibilitychange', visibility);
    s.ctx.onstatechange = null;
    if (s.stage && s.ctx.state === 'running') {
      const out = s.stage.master.gain, now = s.ctx.currentTime;
      const value = out.value;
      out.cancelScheduledValues(now);
      out.setValueAtTime(value, now);
      out.linearRampToValueAtTime(0, now + .22);
      setTimeout(() => close(s.ctx), 260);
    } else close(s.ctx);
    announce();
  }
  async function resume(ctx) {
    let deadline;
    try {
      // Browsers may leave resume pending indefinitely when output is blocked.
      await Promise.race([ctx.resume(), new Promise((_, reject) => {
        deadline = setTimeout(() => reject(new Error('浏览器未允许音频播放。')), 3500);
      })]);
    } finally { clearTimeout(deadline); }
  }
  async function visibility() {
    const s = session;
    if (!s) return;
    clearInterval(s.timer);
    const revision = ++s.revision;
    try {
      if (doc.hidden) await s.ctx.suspend();
      else {
        await resume(s.ctx);
        if (session !== s || revision !== s.revision) return;
        s.stage.schedule();
        s.timer = setInterval(s.stage.schedule, 650);
      }
      if (session === s && revision === s.revision) announce();
    } catch {
      if (session === s && revision === s.revision) stop();
    }
  }
  async function toggle() {
    if (session) { stop(); return false; }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) throw new Error('当前浏览器不支持网页音频。');
    if (doc?.hidden) throw new Error('请返回当前页面后再播放。');
    const s = session = {ctx:new Audio(), revision:0};
    try {
      await resume(s.ctx);
      if (session !== s) return false;
      if (s.ctx.state !== 'running' || doc?.hidden) throw new Error('无法开始播放，请重试。');
      s.stage = stage(s.ctx);
      s.stage.schedule();
      s.timer = setInterval(s.stage.schedule, 650);
      doc?.addEventListener('visibilitychange', visibility);
      s.ctx.onstatechange = () => {
        if (session !== s) return;
        if (s.ctx.state === 'closed') stop();
        else announce();
      };
      announce();
      return true;
    } catch (err) {
      if (session !== s) return false;
      stop();
      throw err;
    }
  }
  window.GXSound = Object.freeze({toggle, isPlaying, stop});
})();
