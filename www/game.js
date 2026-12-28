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
  renderer.render(scene, camera)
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
    for (let i = 0; i < 36; i++) glassUpdate(0, data.weather, false)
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
$('cam').onclick = () => (view = (view + 1) % 3)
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
    b.setPointerCapture(e.pointerId)
    keys.add(b.dataset.key)
  }
  b.onlostpointercapture = () => keys.delete(b.dataset.key)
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
  if (cab.visible !== (view === 0))
    $('drive').classList.toggle('cockpit', view === 0)
  vehicle.visible = view === 2
  cab.visible = view === 0
  hood.visible = view === 1
  vehicle.position.copy(rig.position)
  vehicle.rotation.set(0, -a, roll, 'YXZ')
  for (let i = 0; i < front.length; i++) front[i].rotation.y = -roadWheel
  const offset = view === 2 ? -7 : view === 1 ? 0.82 : 0
  camera.position.set(
    x + offset * sin,
    view === 2 ? 3.28 : 1.43,
    z - offset * cos,
  )
  camera.rotation.set(
    view === 2 ? -0.21 : -0.042,
    -a - yawRate * 0.095,
    roll,
    'YXZ',
  )
  if (wiping) phase = (phase + dt * 5) % (PI * 2)
  else phase = Math.max(0, phase - dt * 8)
  if (view === 0) {
    snowStreaks(speed, data.weather)
    wheel.rotation.z = -steer * 1.24
    speedNeedle.rotation.z = 2.28 - (speed * 4.56) / 220
    rpmNeedle.rotation.z = 2.28 - rpm * 0.00057
    for (let i = 0; i < arms.length; i++) {
      const arm = arms[i]
      arm.end
        .copy(arm.hand.position)
        .multiplyScalar(wheel.scale.x)
        .applyQuaternion(wheel.quaternion)
        .add(wheel.position)
      arm.arm.position.lerpVectors(arm.base, arm.end, 0.45)
      delta.subVectors(arm.end, arm.base)
      arm.arm.scale.y = delta.length() * 0.9
      arm.arm.quaternion.setFromUnitVectors(up, delta.normalize())
    }
    const angle = -0.6 - 0.86 * Math.cos(phase)
    blades[0].rotation.z = blades[1].rotation.z = angle
    if (ticks % 3 === 0) glassUpdate(angle, data.weather, wiping || phase > 0)
    if (ticks === 1 || ticks % (fast ? 12 : 5) === 0) {
      rear.position.set(x, 1.6, z)
      rear.rotation.y = PI - a
      camera.visible = false
      cull(rear)
      renderer.setRenderTarget(rt)
      renderer.render(scene, rear)
      renderer.setRenderTarget(null)
      camera.visible = true
    }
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
  renderer.render(scene, camera)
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
