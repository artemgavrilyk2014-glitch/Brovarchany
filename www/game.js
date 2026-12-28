const preferences = window.Capacitor?.Plugins?.Preferences,
  key = 'brovarchany'
const disk = window.disk || {
  async load() {
    const value =
      (preferences && (await preferences.get({ key })).value) ||
      localStorage.getItem(key)
    return value ? JSON.parse(value) : {}
  },
  async save(data) {
    const value = JSON.stringify(data)
    if (preferences) await preferences.set({ key, value })
    localStorage.setItem(key, value)
  },
}
let data,
  queue = Promise.resolve()
function persist() {
  const snapshot = JSON.parse(JSON.stringify(data))
  queue = queue
    .then(() => disk.save(snapshot))
    .catch((e) => {
      $('error').textContent = 'Помилка запису • ' + e.message
    })
  return queue
}
const weather = ['Хуртовина', 'Ожеледиця', 'Ясно'],
  lights = ['Вимкнено', 'Ближні', 'Дальні']
let driving = false,
  view = 0,
  angle = 0,
  yaw = 2.26,
  fast = matchMedia('(pointer:coarse)').matches,
  light = 1,
  wiping = false,
  phase = 0
let distance = 0,
  lane = 2,
  speed = 0,
  steer = 0,
  elapsed = 0,
  slide = 0,
  subtitle = 0,
  alert = false,
  opened = false,
  mode = 0,
  lastHit = 0
const dialog = document.querySelector('dialog'),
  article = document.querySelector('article'),
  keys = new Set(),
  historyLog = [],
  photos = []
function button(parent, title, action, selected = false) {
  const b = document.createElement('button')
  b.textContent = title
  b.onclick = action
  b.classList.toggle('on', selected)
  parent.append(b)
  return b
}
function panel(title, copy = '') {
  delete dialog.dataset.app
  document.querySelector('h2').textContent = title
  article.textContent = copy
  if (!dialog.open) dialog.showModal()
  keys.clear()
}
function log(line) {
  historyLog.unshift(Math.floor(elapsed) + ' с   ' + line)
  historyLog.length = Math.min(historyLog.length, 32)
}
function say(line) {
  log(line)
  if (!data.passenger) return
  $('sub').textContent = line
  voice(line)
  subtitle = 4
}
function saves() {
  panel(
    'Сейви',
    'Версія ' +
      data.saveVersion +
      ' • ' +
      data.money +
      ' ₴ • Авто в гаражі ' +
      data.garage.length +
      '\n',
  )
  button(article, 'Зберегти', async () => {
    await persist()
    if (!$('error').textContent)
      article.textContent = 'Збережено на цьому пристрої'
  })
  button(article, 'Імпорт JSON', () => $('restore').click())
  button(article, 'Експорт JSON', async () => {
    if (window.Capacitor?.isNativePlatform()) {
      try {
        await Capacitor.Plugins.SaveFile.exportJson({
          value: JSON.stringify(data),
        })
      } catch (e) {
        article.textContent = e.message
      }
      return
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(data)], { type: 'application/json' }),
    )
    a.download = 'Brovarchany.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  })
}
$('restore').onchange = async (e) => {
  const file = e.target.files[0]
  e.target.value = ''
  if (!file) return
  try {
    if (file.size > 1000000) throw Error('Завеликий файл')
    const raw = JSON.parse(await file.text())
    if (
      !raw ||
      !(('money' in raw || 'cash' in raw) && ('garage' in raw || 'cars' in raw))
    )
      throw Error('Бракує даних')
    const next = migrate(raw)
    panel(
      'Замінити прогрес?',
      next.money + ' ₴ • Авто в гаражі ' + next.garage.length + '\n',
    )
    button(article, 'Підтвердити імпорт', async () => {
      await queue
      try {
        await disk.save(next)
        data = next
        distance = finish
        dialog.close()
        changeScene(false)
        refresh()
      } catch (e) {
        article.textContent = e.message
      }
    })
    button(article, 'Скасувати', saves)
  } catch {
    panel('Імпорт', 'Некоректний JSON або несумісна версія. Прогрес збережено.')
  }
}
function modes() {
  panel('Заїзд', 'Бровари  →  Правий берег Києва  •  5.88 км\n')
  button(article, 'Вільна їзда', () => start(0))
  button(article, 'Кар’єра · 500 ₴ за фініш', () => start(1))
  for (let i = 0; i < 3; i++)
    button(
      article,
      weather[i],
      () => {
        data.weather = i
        refresh()
        modes()
      },
      data.weather === i,
    )
  button(article, 'Фари • ' + lights[light], () => {
    light = (light + 1) % 3
    refresh()
    modes()
  })
}
function photo() {
  renderView()
  photos.unshift($('view').toDataURL('image/jpeg', 0.9))
  photos.length = Math.min(8, photos.length)
  gallery()
}
function gallery() {
  panel('Фотографії', photos.length ? '' : 'Зробіть знімок клавішею F2')
  for (const src of photos) {
    const a = document.createElement('a'),
      img = new Image()
    img.src = src
    a.href = src
    a.download = 'Brovarchany.jpg'
    a.append(img)
    article.append(a)
  }
}
function moments() {
  panel(
    'Ігрові моменти',
    historyLog.join('\n') || 'Події з’являться під час заїзду',
  )
}
const menu = [
  ['Заїзд', 'M6 3L21 12L6 21Z', modes],
  [
    'Миттєве повторне відкриття',
    'M4 4V10H10 M4 10A9 9 0 1 1 5 17',
    () => start(mode, true),
  ],
  [
    'Знімки екрана',
    'M2 7H7L9 4H15L17 7H22V20H2Z M16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13',
    photo,
  ],
  [
    'Режим перегляду фотографій',
    'M3 4H21V20H3Z M3 17L9 11L14 16L17 13L21 17 M15 8H17',
    gallery,
  ],
  ['Ігрові моменти', 'M2 12H7L10 4L14 20L17 12H22', moments],
  [
    'Ігрові фільтри',
    'M5 4V20 M12 4V20 M19 4V20 M2 9H8 M9 15H15 M16 7H22',
    () => {
      panel('Ігрові фільтри')
      ;['Оригінал', 'Крига', 'Ретро', 'Моно'].forEach((t, i) =>
        button(article, t, () => {
          $('view').style.filter = [
            'none',
            'hue-rotate(18deg) contrast(1.2)',
            'sepia(.6)',
            'grayscale(1)',
          ][i]
          dialog.close()
        }),
      )
    },
  ],
  ['Сейви', 'M4 3H17L21 7V21H4Z M8 3V9H16V3 M8 21V14H17V21', saves],
  [
    'Налаштування графіки',
    'M2 4H22V17H2Z M12 17V21 M7 21H17',
    () => {
      panel('Графіка')
      for (const phone of [true, false])
        button(
          article,
          phone ? 'Топ FPS (Телефон)' : 'Висока якість',
          () => {
            fast = phone
            resize()
            dialog.close()
          },
          fast === phone,
        )
    },
  ],
]
for (const [name, path, action] of menu) {
  const b = button($('menu'), name, action)
  b.insertAdjacentHTML(
    'afterbegin',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="' +
      path +
      '"/></svg>',
  )
}
for (const color of [
  '#ec643b',
  '#ffca46',
  '#dae2ee',
  '#449de4',
  '#42ab92',
  '#433c50',
]) {
  const b = button($('paint'), '', () => {
    data.paint = color
    refresh()
  })
  b.style.background = color
  b.dataset.color = color
  b.ariaLabel = color
}
;['Збоку', 'Зверху', 'Знизу'].forEach((t, i) =>
  button($('angles'), t, () => {
    angle = i
    yaw = [1.57, 1.58, 2.48][i]
    refresh()
  }),
)
function refresh() {
  const [name, drive, base] = models[data.car]
  for (const p of vehicle.children) p.visible = false
  car(data.car).visible = true
  body.color.set(data.paint)
  trim.color.copy(body.color)
  $('model').textContent = name
  $('stats').textContent =
    (data.distance / 1000).toFixed(2) +
    ' км    /    ' +
    data.score +
    ' очок    /    ' +
    weather[data.weather] +
    '    /    ' +
    data.money +
    ' ₴'
  $('number').textContent =
    'ГАРАЖ   /   ' + String(data.car + 1).padStart(2, '0') + '  —  10'
  const cards = [
    'Привід',
    drive,
    'База',
    base.toFixed(2) + ' м',
    'Погода',
    weather[data.weather],
    'Світло',
    lights[light],
    'Салон',
    '3D • RGB',
    'Звук',
    $('player').paused ? 'Вимкнено' : 'MP3 / WAV',
    'Фізика',
    data.weather === 1 ? 'Ковзання' : 'Зимова',
    'Керування',
    matchMedia('(pointer:coarse)').matches ? 'Мультитач' : 'WASD / стрілки',
  ]
  $('specs').replaceChildren()
  for (let j = 0; j < cards.length; j += 2) {
    const el = document.createElement('div'),
      label = document.createElement('label')
    label.textContent = cards[j]
    el.append(label, cards[j + 1])
    $('specs').append(el)
  }
  for (const b of $('paint').children)
    b.classList.toggle('on', b.dataset.color === data.paint)
  for (const b of $('angles').children)
    b.classList.toggle(
      'on',
      b === $('angles').children[angle] &&
        Math.abs(yaw - [1.57, 1.58, 2.48][angle]) < 0.01,
    )
  resize()
  persist()
}
$('prev').onclick = () => {
  data.car = (data.car + 9) % 10
  refresh()
}
$('next').onclick = () => {
  data.car = (data.car + 1) % 10
  refresh()
}
$('stage').onpointerdown = (e) => $('stage').setPointerCapture(e.pointerId)
$('stage').onpointermove = (e) => {
  if ($('stage').hasPointerCapture(e.pointerId)) {
    yaw += e.movementX * 0.012
    resize()
  }
}
function resize() {
  const w = innerWidth,
    h = innerHeight
  renderer.setPixelRatio(fast ? Math.min(1, 1100 / w) : Math.min(1.6, 2000 / w))
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.clearViewOffset()
  camera.fov = driving ? 65 : 36
  if (!driving) {
    const r = $('stage').getBoundingClientRect(),
      elevation = [0.24, 1.49, 0.048][angle]
    const range =
      Math.max((h / Math.max(100, r.height)) * 4.35, (h / r.width) * 9.2) *
      (data?.car === 7 ? 1.36 : 1)
    camera.position.set(
      Math.sin(yaw) * range * Math.cos(elevation),
      0.72 + range * Math.sin(elevation),
      Math.cos(yaw) * range * Math.cos(elevation),
    )
    camera.lookAt(0, 0.72, 0)
    camera.setViewOffset(
      w,
      h,
      w / 2 - r.x - r.width / 2,
      h / 2 - r.y - r.height / 2,
      w,
      h,
    )
  }
  camera.updateProjectionMatrix()
  if (!driving) renderer.render(scene, camera)
}
window.onresize = resize
function changeScene(run) {
  driving = run
  if (!run) {
    soundUpdate(false)
    window.speechSynthesis?.cancel()
  }
  $('garage').hidden = run
  $('drive').hidden = !run
  studio.visible = !run
  world.visible = run
  rig.visible = run
  scene.background = run ? night : null
  scene.fog = run ? fog : null
  fill.intensity = run ? 0.08 : 0.65
  sky.intensity = run ? 0.19 : 1
  sun.intensity = run ? 0.12 : 1
  keys.clear()
  cab.visible = hood.visible = false
  vehicle.visible = true
  rearGlow.visible = false
  vehicle.position.set(0, 0, 0)
  vehicle.rotation.set(0, 0, 0)
  for (const m of front) m.rotation.y = 0
  resize()
}
function start(m, resume = false) {
  dialog.close()
  setupSound()
  if (!resume || distance >= finish || !scheduledAlert) {
    wet.clearRect(0, 0, pane.width, pane.height)
    for (let i = 0; i < 54; i++) glassUpdate(0, data.weather, false)
    activeIncident = -1
    rpm = 850
    distance = elapsed = speed = slide = steer = 0
    lane = 2
    resetTrip()
    lastHit = -10
  }
  mode = m
  view = 0
  ticks = frames = frameTime = 0
  changeScene(true)
  say('Їдемо до Києва. Обережно, слизько!')
  hud()
}
$('home').onclick = () => {
  changeScene(false)
  refresh()
}
$('cam').onclick = () => (view = (view + 2) % 3)
$('wipe').onclick = () => {
  wiping = !wiping
  $('wipe').classList.toggle('on', wiping)
}
$('lamp').onclick = () => {
  light = (light + 1) % 3
  hud()
}
$('bridge').onclick = () =>
  panel(
    'Міст на Правий берег',
    opened
      ? 'Проїзд відкрито'
      : 'Проїзд закритий • чекайте на відбій у Telegram',
  )
$('career').onclick = () =>
  panel(
    'Кар’єра',
    data.money +
      ' ₴ • ' +
      data.score +
      ' очок\n' +
      (mode
        ? 'Фінішуйте на Правому березі для винагороди.'
        : 'Вільна їзда. Режим кар’єри доступний у гаражі.'),
  )
$('story').onclick = moments
$('saves').onclick = saves
$('talk').onclick = () => {
  data.passenger = !data.passenger
  if (!data.passenger) window.speechSynthesis?.cancel()
  $('sub').textContent = ''
  hud()
  persist()
}
$('phone').onclick = phone
$('music').onclick = () => {
  panel('Музика')
  button(article, 'Вибрати MP3 або WAV', () => $('track').click())
  const p = $('player')
  if (p.src)
    button(article, p.paused ? 'Продовжити' : 'Пауза', () => {
      if (p.paused) p.play()
      else p.pause()
      dialog.close()
    })
}
$('track').onchange = async (e) => {
  const file = e.target.files[0],
    p = $('player')
  if (!file) return
  e.target.value = ''
  if (p.src) URL.revokeObjectURL(p.src)
  p.src = URL.createObjectURL(file)
  try {
    await p.play()
    dialog.close()
  } catch {
    article.textContent = 'Не вдалося відтворити файл'
  }
}
window.onkeydown = (e) => {
  if (driving && e.code === 'Space' && !dialog.open) e.preventDefault()
  if (e.repeat) return
  if (dialog.open) {
    if (e.code === 'KeyP' && dialog.dataset.app) dialog.close()
    return
  }
  keys.add(e.code)

  if (e.code === 'F2') {
    e.preventDefault()
    photo()
  }
  if (e.code === 'KeyP' && driving) phone()
  if (!driving) return
  if (e.code === 'KeyC') $('cam').click()
  if (e.code === 'Escape') $('home').click()
}
window.onkeyup = (e) => keys.delete(e.code)
window.onblur = () => keys.clear()
for (const b of document.querySelectorAll('[data-key]')) {
  b.onpointerdown = (e) => {
    e.preventDefault()
    b.classList.add('pressed')
    b.setPointerCapture(e.pointerId)
    keys.add(b.dataset.key)
  }
  b.onlostpointercapture = b.onpointercancel = () => {
    b.classList.remove('pressed')
    keys.delete(b.dataset.key)
  }
}
document.onvisibilitychange = () => {
  if (document.hidden && data) {
    keys.clear()
    persist()
    soundUpdate(false)
    audioContext?.suspend()
  } else if (driving) audioContext?.resume()
}
const speedLabels = Array.from({ length: 209 }, (_, i) => i + ' км/год')
let shownSpeed = -1
function hud() {
  $('trip').textContent =
    ((finish - distance) / 1000).toFixed(2) +
    ' км   •   ' +
    Math.floor(elapsed) +
    ' с'
  $('nav').textContent =
    activeIncident < 0
      ? navigation(distance, data.weather)
      : incidents[activeIncident]
  $('surface').textContent =
    (reverse ? 'R • ' : '') +
    surfaces[surface] +
    (keys.has('Space') ? ' • Ручник' : '') +
    (mode
      ? alert
        ? ' • Штраф на паузі'
        : ' • ' +
          Math.max(0, Math.ceil(190 - penaltyClock)) +
          ' с • −' +
          fee() +
          ' ₴'
      : '')
  $('bridge').textContent = opened ? 'Міст' : 'Міст ×'
  $('bridge').classList.toggle('closed', !opened)
  $('speed').textContent = speedLabels[Math.round(speed)]
  $('talk').textContent = 'Пасажирка ' + (data.passenger ? '✓' : '×')
  $('lamp').textContent = 'Фари · ' + lights[light]
}
let frames = 0,
  frameTime = 0,
  last = 0,
  ticks = 0,
  dirtyTime = 0
let chaseAngle = 0,
  chaseOffset = 0,
  chasePitch = 0,
  previousView = -1
function aimCamera(dt, a, x, z) {
  const cut = previousView !== view || ticks === 1
  previousView = view
  const chase = view === 2
  const follow = cut ? 1 : 1 - Math.exp(-dt * 6)
  const baseAngle = a - yawRate * 0.24
  chaseAngle +=
    Math.atan2(
      Math.sin(baseAngle - chaseAngle),
      Math.cos(baseAngle - chaseAngle),
    ) * follow
  chaseOffset +=
    (Math.max(-0.85, Math.min(0.85, slide * 0.12 + steer * 0.49)) -
      chaseOffset) *
    follow
  const rough = surface === 3 ? 0.038 : surface === 2 ? 0.018 : 0.008
  const bumps =
    rough * (Math.sin(distance * 1.4) + Math.sin(distance * 0.61) * 0.65)
  const len = models[data.car][3],
    height = models[data.car][4]
  const radius = chase
    ? len * 0.53 + 4.12 + speed * 0.006
    : view === 1
      ? -0.82
      : 0
  const bearing = chase ? chaseAngle : a
  const shoulder = chase ? chaseOffset : view === 0 ? driverSeat : 0
  const eye = chase ? height * 0.72 + 1.72 + speed * 0.0015 : 1.43
  chasePitch += (bumps - chasePitch) * follow
  camera.position.set(
    x - radius * Math.sin(bearing) + shoulder * Math.cos(bearing),
    eye + (chase ? chasePitch : bumps),
    z + radius * Math.cos(bearing) + shoulder * Math.sin(bearing),
  )
  const pitch = chase ? -0.227 - speed * 0.00017 : -0.042 + bumps * 0.28
  camera.rotation.set(
    pitch,
    chase
      ? -bearing + shoulder * 0.1
      : -a - yawRate * 0.095 - (view === 0 ? lookRight : 0),
    chase ? roll * 0.34 : roll,
    'YXZ',
  )
  const targetFov = chase ? 53 + Math.min(7, speed * 0.041) : 65
  if (Math.abs(camera.fov - targetFov) > 0.04) {
    camera.fov += (targetFov - camera.fov) * follow
    camera.updateProjectionMatrix()
  }
}

function drive(dt) {
  elapsed += dt
  dirtyTime += dt
  if (!alert) penaltyClock += dt
  const steps = Math.ceil(dt * 120) || 1
  let moved = 0
  for (let i = 0; i < steps && distance < finish; i++)
    moved += advance(dt / steps)
  if (shownSpeed !== Math.round(speed)) {
    shownSpeed = Math.round(speed)
    $('speed').textContent = speedLabels[shownSpeed]
  }

  if (distance >= finish) {
    const reward = mode ? 500 - fee() : 0
    data.money += reward
    data.score += Math.round(10000 / Math.max(1, penaltyClock))
    if (!data.garage.includes(data.car)) data.garage.push(data.car)
    log('Фініш')
    $('home').click()
    panel(
      'Правий берег • Фініш',
      Math.floor(elapsed) + ' с' + (mode ? '   +' + reward + ' ₴' : ''),
    )
    return
  }
  if (subtitle > 0 && (subtitle -= dt) <= 0) $('sub').textContent = ''
  const roadAngle = heading(distance),
    a = roadAngle + courseError,
    sin = Math.sin(a),
    cos = Math.cos(a)
  const x = coordinate(routeX, distance) + lane * Math.cos(roadAngle)
  const z = coordinate(routeZ, distance) + lane * Math.sin(roadAngle)
  lightOrigin.set(x, z)
  updateLights(x, z)
  lightDirection.set(sin, -cos)
  roadUniforms.lamp.value = light
  for (let i = 0; i < traffic.length; i++) {
    const ai = carsOnRoad[i],
      model = traffic[i]
    model.visible = ai.d > 0 && ai.d < finish && Math.abs(ai.d - distance) < 260
    if (model.visible) {
      onRoad(model, ai.d, ai.lane)
      if (ai.v < 0) model.rotation.y += PI
    }
  }
  rig.position.set(x, 0, z)
  rig.rotation.y = -a
  beam.intensity = light === 0 ? 0 : light === 1 ? 2 : 4
  beam.distance = light === 1 ? 42 : 85
  if (previousView !== view || ticks === 1)
    $('drive').classList.toggle('cockpit', view === 0)
  vehicle.visible = view === 2
  cab.visible = view === 0
  hood.visible = view === 1
  vehicle.position.copy(rig.position)
  vehicle.rotation.set(0, -a, roll, 'YXZ')
  for (let i = 0; i < front.length; i++) front[i].rotation.y = -roadWheel
  aimCamera(dt, a, x, z)
  const tires = tireSets[data.car]
  for (let i = 0; i < tires.length; i++)
    tires[i].rotation.x -=
      moved / (data.car === 7 || data.car === 8 ? 0.41 : 0.342)
  updateExterior(dt, light)
  if (wiping) phase = (phase + dt * 5) % (PI * 2)
  else phase = Math.max(0, phase - dt * 8)
  if (view === 0) {
    lampPass.value =
      0.14 +
      0.56 * Math.exp(-(((distance % 40) - 32) ** 2) / 68) +
      0.17 * Math.exp(-((distance % 40) ** 2) / 42)
    crossing.value = Math.max(
      0,
      1 -
        Math.min(
          Math.abs(carsOnRoad[1].d - distance - 6),
          Math.abs(carsOnRoad[2].d - distance - 6),
        ) /
          23,
    )
    const vibration = Math.min(1, speed / 100)
    cab.position.y =
      0.0012 * vibration * Math.sin(distance * 0.76) +
      0.0019 * vibration * Math.sin(distance * 0.29)
    cab.position.x = roll * 0.38
    cab.rotation.set(0, lookRight + yawRate * 0.055, -roll * 0.48, 'YXZ')
    snowStreaks(speed, data.weather)
    wheel.rotation.z = -steer * 1.24
    speedNeedle.rotation.z = 2.28 - (speed * 4.56) / 220
    rpmNeedle.rotation.z = 2.28 - rpm * 0.00057
    for (let i = 0; i < arms.length; i++) {
      const arm = arms[i]
      arm.end
        .copy(arm.hand.position)
        .add(arm.wrist)
        .multiplyScalar(wheel.scale.x)
        .applyQuaternion(wheel.quaternion)
        .add(wheel.position)
      arm.arm.position.lerpVectors(arm.base, arm.end, 0.5)
      delta.subVectors(arm.end, arm.base)
      arm.arm.scale.y = delta.length()
      arm.arm.quaternion.setFromUnitVectors(up, delta.normalize())
    }
    const angle = -0.65 - 0.92 * Math.cos(phase)
    blades[0].rotation.z = blades[1].rotation.z = angle
    if (ticks % 3 === 0) glassUpdate(angle, data.weather, wiping || phase > 0)
  }
  cull(camera)
  snow.visible = data.weather === 0
  if (snow.visible) {
    snow.position.copy(camera.position)
    for (let j = 0; j < flakes.length; j += 3) {
      flakes[j + 1] -= dt * 6
      flakes[j] -= moved * sin
      flakes[j + 2] += moved * cos
      if (flakes[j] < -25) flakes[j] += 50
      if (flakes[j] > 25) flakes[j] -= 50
      if (flakes[j + 1] < -3) flakes[j + 1] += 28
      if (flakes[j + 2] > 25) flakes[j + 2] -= 50
    }
    snowGeo.attributes.position.needsUpdate = true
  }
}
function frame(now) {
  const duration = now - last
  last = now
  requestAnimationFrame(frame)
  if (document.hidden || !driving) return
  const dt = Math.min(0.1, duration / 1000)
  updateRadar(dt)
  soundUpdate(!dialog.open)
  if (dialog.open) return
  ticks++
  frames++
  frameTime += duration
  drive(dt)
  renderView()
}
let samples = 0
function telemetry() {
  if (!driving || document.hidden || dialog.open || !frames) return
  if (dirtyTime >= 10) {
    dirtyTime = 0
    persist()
  }
  if (frameTime >= 250) {
    const ms = frameTime / frames
    $('fps').textContent =
      (1000 / ms).toFixed(1) + ' FPS · ' + ms.toFixed(1) + 'ms'
    hud()
    if (fast && ++samples >= 4) {
      samples = 0
      const ratio = renderer.getPixelRatio()
      const max = Math.min(1, 1100 / innerWidth)
      const next =
        ms > 20
          ? Math.max(max * 0.62, ratio * 0.9)
          : ms < 15
            ? Math.min(max, ratio * 1.05)
            : ratio
      if (next !== ratio) renderer.setPixelRatio(next)
    }
    frameTime = frames = 0
  }
}
async function init() {
  data = migrate(await disk.load())
  if (!models[data.car]) data.car = 0
  changeScene(false)
  refresh()
  setInterval(telemetry, 300)
  requestAnimationFrame(frame)
}
init().catch((e) => {
  $('error').textContent = e.message
})
