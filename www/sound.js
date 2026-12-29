let audioContext,
  engine,
  siren,
  sweep,
  impact,
  rpm = 850
function setupSound() {
  if (audioContext) {
    audioContext.resume()
    return
  }
  if (!window.AudioContext) return
  const ctx = (audioContext = new AudioContext())
  function channel(source, cutoff) {
    const filter = ctx.createBiquadFilter(),
      gain = ctx.createGain()
    filter.frequency.value = cutoff
    gain.gain.value = 0
    source.connect(filter).connect(gain).connect(ctx.destination)
    source.start()
    return { level: gain.gain, pitch: source.frequency }
  }
  const motor = ctx.createOscillator()
  motor.type = 'sawtooth'
  engine = channel(motor, 390)
  siren = channel(ctx.createOscillator(), 1200)
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  function noise(hz) {
    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.loop = true
    return channel(src, hz).level
  }
  sweep = noise(1900)
  impact = noise(260)
  installEffects(ctx)
}
function crash() {
  if (!audioContext) return
  if (samples.crash) return playEffect('crash', 0.8)
  const now = audioContext.currentTime
  impact.cancelScheduledValues(now)
  impact.setValueAtTime(0.85, now)
  impact.exponentialRampToValueAtTime(0.0001, now + 0.38)
}
function soundUpdate(active) {
  if (!audioContext) return
  if (engine.sample)
    engine.sample.playbackRate.setTargetAtTime(
      0.65 + rpm / 3600,
      audioContext.currentTime,
      0.055,
    )
  else engine.pitch.value = rpm / 30
  engine.level.value = active ? 0.042 + rpm * 0.000008 : 0
  sweep.value = active && wiping ? 0.037 * Math.abs(Math.sin(phase)) : 0
  siren.pitch.value = 610 + 205 * Math.sin(audioContext.currentTime * 2.7)
  const warning =
    driving && alert && !document.hidden && dialog.dataset.app !== 'pause'
  if (siren.sample && warning && !siren.started) {
    siren.sample.start()
    siren.started = true
  }
  siren.level.value = warning ? (siren.sample?.buffer ? 0.25 : 0.055) : 0
}
function voice(line) {
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return
  const speech = new SpeechSynthesisUtterance(line)
  speech.lang = 'uk-UA'
  const ukrainian = speechSynthesis
    .getVoices()
    .find((v) => /^uk[-_]/i.test(v.lang))
  if (ukrainian) speech.voice = ukrainian
  speechSynthesis.cancel()
  speechSynthesis.speak(speech)
}
const samples = Object.create(null)
function playEffect(name, volume = 0.5, rate = 1) {
  if (!audioContext) return false
  if (!samples[name]) {
    const o = audioContext.createOscillator(),
      g = audioContext.createGain(),
      now = audioContext.currentTime
    o.frequency.value = name === 'horn' ? 394 : 1060
    g.gain.setValueAtTime(0.07, now)
    g.gain.exponentialRampToValueAtTime(
      0.0001,
      now + (name === 'horn' ? 0.38 : 0.05),
    )
    o.connect(g).connect(audioContext.destination)
    o.start()
    o.stop(now + 0.4)
    return false
  }
  const node = audioContext.createBufferSource(),
    gain = audioContext.createGain()
  node.buffer = samples[name]
  node.playbackRate.value = rate
  gain.gain.value = volume
  node.connect(gain).connect(audioContext.destination)
  node.start()
  return true
}
async function installEffects(ctx) {
  await Promise.all(
    ['engine.wav', 'siren.ogg', 'crash.wav', 'horn.wav', 'relay.ogg'].map(
      async (file) => {
        const name = file.split('.')[0]
        try {
          const response = await fetch('assets/audio/' + file)
          if (!response.ok) throw Error(file)
          const buffer = await ctx.decodeAudioData(await response.arrayBuffer())
          samples[name] = buffer
          if (name !== 'engine' && name !== 'siren') return
          const source = ctx.createBufferSource(),
            gain = ctx.createGain()
          gain.gain.value = 0
          source.buffer = buffer
          source.loop = true
          source.connect(gain).connect(ctx.destination)
          const channel = name === 'engine' ? engine : siren
          channel.level.value = 0
          channel.sample = source
          channel.level = gain.gain
          if (name === 'engine') source.start()
        } catch (e) {
          console.warn('Резервний звук', file)
        }
      },
    ),
  )
}
