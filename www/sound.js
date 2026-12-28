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
}
function crash() {
  if (!audioContext) return
  const now = audioContext.currentTime
  impact.cancelScheduledValues(now)
  impact.setValueAtTime(0.85, now)
  impact.exponentialRampToValueAtTime(0.0001, now + 0.38)
}
function soundUpdate(active) {
  if (!audioContext) return
  engine.pitch.value = rpm / 30
  engine.level.value = active ? 0.042 + rpm * 0.000008 : 0
  sweep.value = active && wiping ? 0.037 * Math.abs(Math.sin(phase)) : 0
  siren.pitch.value = 610 + 205 * Math.sin(audioContext.currentTime * 2.7)
  siren.level.value = driving && alert && !document.hidden ? 0.055 : 0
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
