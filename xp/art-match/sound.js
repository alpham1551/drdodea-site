// Music clips and small room sounds. Everything waits for the first tap, as phones require.
const Sound = (() => {
  let ctx, out, music, meter, bins, playing = null, wanted = null, muted = false
  const clips = {}

  function wake() {
    if (!ctx) {
      ctx = new AudioContext()
      out = ctx.createGain(); out.gain.value = muted ? 0 : 1; out.connect(ctx.destination)
      meter = ctx.createAnalyser(); meter.fftSize = 256; meter.smoothingTimeConstant = .75
      music = ctx.createGain(); music.connect(meter); meter.connect(out)
      bins = new Uint8Array(meter.frequencyBinCount)
    }
    ctx.resume()
  }
  const load = id => clips[id] ||= fetch(`music/${id}.mp3`).then(r => { if (!r.ok) throw Error(id); return r.arrayBuffer() }).then(b => ctx.decodeAudioData(b)).catch(e => { delete clips[id]; console.warn('music', e) })

  async function play(id) {
    stop(); wanted = id
    const clip = await load(id)
    if (!clip || wanted !== id) return
    const src = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime
    src.buffer = clip; src.loop = true; src.connect(g); g.connect(music)
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.9, t + .35)
    src.start(); playing = { src, g, id }
  }
  function stop() {
    wanted = null
    if (!playing) return
    const { src, g } = playing, t = ctx.currentTime
    g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .45)
    src.stop(t + .5); playing = null
  }
  // n numbers from 0 to 1, low notes first
  function levels(n) {
    if (!playing) return Array(n).fill(0)
    meter.getByteFrequencyData(bins)
    return Array.from({ length: n }, (_, i) => { const a = Math.floor(1.7 ** i) , b = Math.max(a + 1, Math.floor(1.7 ** (i + 1))); let m = 0; for (let k = a; k < b; k++) m = Math.max(m, bins[k] || 0); return Math.min(1, (m / 255) ** 1.8 * (1 + i * .07)) })
  }

  function tone(f, at, len, vol, type = 'sine', to = f) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len)
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + len)
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02)
  }
  function noise(at, len, vol, f, to = f, q = .8) {
    const n = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = n.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + at
    s.buffer = n; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len)
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len)
    s.connect(b); b.connect(g); g.connect(out); s.start(t)
  }
  const on = f => (...a) => { if (ctx) f(...a) }
  return {
    wake, load, stop, levels, play: on(play),
    keep: on(() => { noise(0, .04, .25, 1800); tone(784, 0, .5, .16); tone(1175, .07, .7, .13) }),
    drop: on(() => { noise(0, .34, .22, 1400, 260); tone(120, .36, .3, .5, 'sine', 45); noise(.36, .14, .5, 220) }),
    step: on(i => { noise(0, .06, .12, i % 2 ? 420 : 340, 160); tone(95, 0, .07, .12, 'sine', 60) }),
    back: on(() => tone(330, 0, .12, .1, 'triangle', 240)),
    match: on(() => [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, i * .1, 1.6, .11, 'triangle'); tone(f / 2, i * .1, 1.4, .05) })),
    hater: on(() => [311, 294, 277, 262].forEach((f, i) => tone(f, i * .34, i === 3 ? 1.1 : .32, .09, 'sawtooth', i === 3 ? 233 : f * .98))),
    apathy: on(() => { for (let c = 0; c < 3; c++) for (let k = 0; k < 4; k++) tone(4300, c * .9 + k * .055, .045, .05) }),
    get id() { return playing?.id ?? null },
    get muted() { return muted },
    mute(v) { muted = v; if (ctx) out.gain.setTargetAtTime(v ? 0 : 1, ctx.currentTime, .03) },
    sleep(v) { if (ctx) v ? ctx.suspend() : ctx.resume() },
  }
})()
