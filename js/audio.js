/* Meja Berita – tiny synthesized sound effects (no audio files to download). */
const SFX = (() => {
  let ctx = null, muted = false;
  try { muted = localStorage.getItem('mb-muted') === '1'; } catch (e) {}
  function ac() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type = 'sine', vol = .2, when = 0, slide = 0) {
    const c = ac(); if (!c || muted) return;
    const t = c.currentTime + when, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02);
  }
  function noise(dur, vol = .2, freq = 1200, when = 0) {
    const c = ac(); if (!c || muted) return;
    const t = c.currentTime + when, len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f).connect(g).connect(c.destination); s.start(t);
  }
  return {
    unlock: ac,
    get muted() { return muted; },
    toggle() { muted = !muted; try { localStorage.setItem('mb-muted', muted ? '1' : '0'); } catch (e) {} return muted; },
    stamp() { tone(140, .18, 'sine', .5, 0, -90); noise(.08, .5, 400); },
    paper() { noise(.22, .18, 2600); },
    ping() { tone(880, .12, 'triangle', .15); tone(1320, .18, 'triangle', .12, .08); },
    tick(fast) { tone(fast ? 2200 : 1800, .03, 'square', .04); },
    bell() { [0, .35, .7].forEach((w, i) => { tone(i === 1 ? 660 : 880, .6, 'sine', .22, w); tone(i === 1 ? 1320 : 1760, .4, 'sine', .06, w); }); },
    tool() { tone(520, .07, 'square', .06); tone(780, .09, 'square', .05, .06); },
    ring() { [0, .25, 1, 1.25].forEach(w => tone(1100, .2, 'sine', .12, w)); },
    good() { tone(660, .12, 'triangle', .18); tone(990, .2, 'triangle', .16, .1); },
    bad() { tone(220, .25, 'sawtooth', .1, 0, -60); },
    clue() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, 'triangle', .14, i * .09)); },
  };
})();
