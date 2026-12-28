const incidents = [
  'Блокпост • об’їзд ліворуч',
  'ДТП • об’їзд ліворуч',
  'Снігоприбиральна машина • обгін ліворуч',
  'Раптова ожеледиця',
]
const positions = new Float64Array(4),
  warnings = new Uint8Array(4),
  messages = []
let activeIncident = -1,
  surface = 0,
  penaltyClock = 0,
  alertLeft = 0,
  scheduledAlert = 0,
  gateLift = 1,
  noticeLeft = 0
function resetTrip() {
  messages.length = 0
  penaltyClock = alertLeft = noticeLeft = 0
  scheduledAlert = 4270 + Math.random() * 180
  gateLift = 1
  alert = false
  opened = true
  $('notice').hidden = true
  warnings.fill(0)
  const zones = [1550, 2150, 2930, 3770]
  for (let i = 0; i < 4; i++) {
    const d =
      zones.splice(Math.floor(Math.random() * zones.length), 1)[0] +
      Math.random() * 230
    positions[i] = d
    onRoad(props[i], d, i === 3 ? 0 : 3)
  }
}
function notice(line) {
  $('notice').textContent = line
  $('notice').hidden = false
  noticeLeft = 6
}
function radar(on) {
  alert = on
  alertLeft = on ? 28 : 0
  const line = on
    ? 'Повітряна тривога • міст закрито'
    : 'Відбій • міст відкривається'
  messages.unshift(Math.floor(elapsed) + ' с   ' + line)
  if (messages.length > 12) messages.pop()
  notice('Симуляція · Telegram • ' + line)
  say(
    on
      ? 'Тривога! Міст перекрито. Зупинись перед шлагбаумом.'
      : 'Відбій. Можемо їхати.',
  )
  if (dialog.open && dialog.dataset.app === 'radar') telegram()
  hud()
}
function updateRadar(dt) {
  if (noticeLeft > 0 && (noticeLeft -= dt) <= 0) $('notice').hidden = true
  if (alert) {
    alertLeft -= dt
    if (alertLeft <= 0) radar(false)
  } else if (distance >= scheduledAlert && distance < bridgeAt - 15) {
    scheduledAlert = Infinity
    radar(true)
  }
  gateLift = Math.max(0, Math.min(1, gateLift + (alert ? -1 : 1) * dt * 0.74))
  opened = !alert && gateLift > 0.94
  gates[0].rotation.z = gateLift * 1.48
  gates[1].rotation.z = -gateLift * 1.48
  patrol.visible = !opened
  flashBlue.visible = Math.sin(elapsed * 17) > 0
  flashRed.visible = !flashBlue.visible
}
function roadEvents(dt) {
  activeIncident = -1
  let icy = false
  for (let i = 0; i < 4; i++) {
    if (i === 2 && positions[i] - distance < 220 && positions[i] < 4180) {
      positions[i] += dt * 6
      onRoad(plow, positions[i], 3)
    }
    const gap = positions[i] - distance
    props[i].visible = gap < 260 && gap > -180
    if (gap < 165 && gap > -5) {
      activeIncident = i
      if (!warnings[i]) {
        warnings[i] = 1
        notice(incidents[i])
        say(incidents[i])
      }
    }
    if (i === 3 && Math.abs(gap) <= 42) icy = true
  }
  surface = surfaceAt(distance, lane, data.weather, icy)
}
function collision() {
  if (elapsed - lastHit < 1.2) return
  lastHit = elapsed
  crash()
  say('Ой! Обережно!')
}
function advance(dt) {
  roadEvents(dt)
  const gas = keys.has('KeyW') || keys.has('ArrowUp'),
    brake = keys.has('KeyS') || keys.has('ArrowDown'),
    hand = keys.has('Space')
  const direction =
    Number(keys.has('KeyD') || keys.has('ArrowRight')) -
    Number(keys.has('KeyA') || keys.has('ArrowLeft'))
  steer += (direction - steer) * (1 - Math.exp(-7 * dt))
  const powertrain = models[data.car][1],
    before = speed
  speed = Math.max(
    0,
    Math.min(
      208,
      speed +
        dt *
          acceleration(speed, powertrain, surface, gas && !hand, brake, hand),
    ),
  )
  rpm +=
    (850 + (speed % 47) * 115 + (gas ? 510 : 0) - rpm) * (1 - Math.exp(-8 * dt))
  if (before < 130 && speed >= 130) say('Уже 130! Скинь швидкість, будь ласка.')
  const drift = slide,
    traction = grip[surface] * (hand ? 0.34 : 1)
  const bias = powertrain === 'RWD' ? 1.22 : powertrain === 'AWD' ? 0.96 : 0.89
  const bendRate = heading(distance + 1) - heading(distance)
  const target =
    steer * speed * 0.064 * bias * (hand ? 2 : 1) -
    bendRate * speed * speed * 0.014 * (1.2 - traction)
  slide += (target - slide) * (1 - Math.exp(-dt * (0.5 + traction * 5)))
  if (speed < 1) slide = 0
  if (Math.abs(slide) > 5 && Math.abs(drift) <= 5)
    say('Нас заносить! Тримай кермо!')
  lane += slide * dt
  if (Math.abs(lane) > 6.55) {
    lane = Math.sign(lane) * 6.5
    slide *= -0.45
    speed *= 0.65
    collision()
  }
  let limit = finish
  if (!opened && distance < bridgeAt) limit = Math.max(distance, bridgeAt - 6)
  for (let i = 0; i < 3; i++) {
    const gap = positions[i] - distance
    if (gap > 0 && gap < 12 && lane > (i === 0 ? -0.9 : 0.1))
      limit = Math.min(limit, Math.max(distance, positions[i] - 6))
  }
  const moved = Math.min(limit - distance, (speed * dt) / 3.6)
  if (distance + moved >= limit && limit < finish) {
    if (speed > 7) collision()
    speed = 0
    // Дозволяємо маневр на малій швидкості перед перешкодою.
    lane = Math.max(-6.5, Math.min(6.5, lane + steer * dt * 2.5))
  }
  data.distance += moved
  distance += moved
  return moved
}
function fee() {
  return mode
    ? Math.min(500, Math.max(0, Math.floor(penaltyClock - 190)) * 2)
    : 0
}
function phone() {
  panel('Смартфон', 'БРОВАРЧАНИ   /   ІГРОВІ СЕРВІСИ\n')
  dialog.dataset.app = 'phone'
  button(article, '✈  Telegram · Бровари | Київ Радар', telegram)
  button(article, '→  Навігатор', () => {
    panel(
      'Навігатор',
      navigation(distance) +
        '\n\n' +
        stops
          .map(
            ([d, t]) =>
              (d <= distance ? '✓  ' : '○  ') +
              t +
              '   ' +
              (d / 1000).toFixed(2) +
              ' км',
          )
          .join('\n') +
        '\n',
    )
    back()
  })
  button(article, '♫  Музика', () => {
    $('music').click()
    back()
  })
  button(article, '₴  Моно / Каса', () => {
    panel(
      'Моно / Каса',
      data.money +
        ' ₴   •   Ігровий баланс\n' +
        (mode
          ? 'Винагорода за фініш   ' +
            (500 - fee()) +
            ' ₴\nШтраф   ' +
            fee() +
            ' ₴\nПісля 190 с — 2 ₴/с. Тривога зупиняє відлік.'
          : 'Вільна їзда без штрафу') +
        '\n',
    )
    back()
  })
}
function back() {
  button(article, '← До застосунків', phone)
}
function telegram() {
  panel(
    'Бровари | Київ Радар',
    'Telegram • ігрова симуляція\n' +
      (messages.join('\n') || 'Повідомлень немає') +
      '\n',
  )
  dialog.dataset.app = 'radar'
  if (!alert && distance < bridgeAt - 20)
    button(article, 'Симулювати тривогу', () => {
      if (distance > 4000) scheduledAlert = Infinity
      radar(true)
    })
  back()
}
