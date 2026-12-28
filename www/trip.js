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
let courseError = 0,
  yawRate = 0,
  roadWheel = 0,
  roll = 0,
  reverse = false
const carsOnRoad = [
  { start: 126, d: 126, lane: 2.95, v: 14 },
  { start: 276, d: 276, lane: -3.15, v: -18 },
  { start: 552, d: 552, lane: -3.15, v: -15 },
]
function resetTrip() {
  courseError = yawRate = roadWheel = roll = 0
  reverse = false
  for (const car of carsOnRoad) car.d = car.start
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
  steer += (direction - steer) * (1 - Math.exp(-(direction ? 6 : 11) * dt))
  if (speed < 0.3) reverse = keys.has('KeyR')
  const throttle = reverse ? keys.has('KeyR') : gas
  const stopping = brake || (reverse ? !keys.has('KeyR') : keys.has('KeyR'))
  const powertrain = models[data.car][1],
    before = speed
  speed = Math.max(
    0,
    Math.min(
      reverse ? 16 : 208,
      speed +
        dt *
          acceleration(
            speed,
            powertrain,
            surface,
            throttle && !hand,
            stopping,
            hand,
          ),
    ),
  )
  rpm +=
    (850 + (speed % 47) * 115 + (gas ? 510 : 0) - rpm) * (1 - Math.exp(-8 * dt))
  if (before < 130 && speed >= 130) say('Уже 130! Скинь швидкість, будь ласка.')
  const axle = models[data.car][2] || 2.55
  const v = speed / 3.6
  const traction = grip[surface]
  const bias = powertrain === 'RWD' ? 1.08 : powertrain === 'AWD' ? 1 : 0.96
  const steeringRatio = 0.019 + 0.29 / (1 + (v * v) / 28)
  roadWheel = steer * steeringRatio
  const desiredYaw =
    ((v * Math.tan(roadWheel) * bias) / axle) *
    (hand ? 1.55 : 1) *
    (reverse ? -1 : 1)
  const maxYaw = (10.8 * traction) / Math.max(3, v)
  const yawTarget = Math.max(-maxYaw, Math.min(maxYaw, desiredYaw))
  yawRate += (yawTarget - yawRate) * (1 - Math.exp(-dt * (4 + traction * 10)))
  if (v < 0.05) yawRate = 0
  const drift = slide
  const slip = -yawRate * v * (hand ? 0.46 : 0.055 / traction)
  slide += (slip - slide) * (1 - Math.exp(-dt * (2 + traction * 6)))
  if (Math.abs(slide) > 3 && Math.abs(drift) <= 3)
    say('Нас заносить! Тримай кермо!')
  roll += (yawRate * v * 0.0038 - roll) * (1 - Math.exp(-dt * 6))
  const oldAngle = heading(distance)
  const curvature = heading(distance + 0.5) - heading(distance - 0.5)
  const mid = courseError + yawRate * dt * 0.5
  const signedV = reverse ? -v : v
  const longitudinal =
    (signedV * Math.cos(mid) - slide * Math.sin(mid)) / (1 - curvature * lane)
  const lateral = signedV * Math.sin(mid) + slide * Math.cos(mid)
  lane += lateral * dt
  let limit = finish
  if (!opened && distance < bridgeAt) limit = Math.max(distance, bridgeAt - 6)
  for (let i = 0; i < 3; i++) {
    const gap = positions[i] - distance
    if (gap > 0 && gap < 12 && lane > (i === 0 ? -0.9 : 0.1))
      limit = Math.min(limit, Math.max(distance, positions[i] - 6))
  }
  for (let i = 0; i < carsOnRoad.length; i++) {
    const other = carsOnRoad[i]
    const oldGap = other.d - distance
    other.d += other.v * dt
    if (other.d < distance - 130) other.d = distance + 380 + i * 94
    if (other.d > distance + 720 && other.v > 0) other.d = distance + 345
    if (other.v > 0 && other.d < bridgeAt && !opened)
      other.d = Math.min(other.d, bridgeAt - 13)
    if (
      Math.abs(other.lane - lane) < 1.94 &&
      oldGap >= 4.6 &&
      other.d - distance - longitudinal * dt < 4.6
    ) {
      speed *= other.v < 0 ? 0.22 : 0.56
      collision()
      if (other.v > 0)
        limit = Math.min(limit, Math.max(distance, other.d - 4.6))
      else {
        lane = Math.max(lane, -1.05)
        courseError = 0.04
      }
    }
  }
  const moved = Math.max(
    -distance,
    Math.min(limit - distance, longitudinal * dt),
  )
  if (
    (distance + moved >= limit && limit < finish && !reverse) ||
    (distance + moved <= 0 && reverse)
  ) {
    if (speed > 7) collision()
    speed = 0
    slide = yawRate = 0
  }
  data.distance += Math.abs(moved)
  distance += moved
  courseError += yawRate * dt - (heading(distance) - oldAngle)
  if (Math.abs(lane) > 6.55) {
    const side = Math.sign(lane)
    lane = side * 6.5
    if (side * lateral > 0) {
      speed *= Math.max(0.25, 0.88 - Math.abs(courseError))
      courseError = -side * 0.045 * (reverse ? -1 : 1)
      slide = yawRate = 0
      collision()
    }
  }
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
      navigation(distance, data.weather) +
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
