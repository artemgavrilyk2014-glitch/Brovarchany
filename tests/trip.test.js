const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const vm = require('node:vm')
const html = readFileSync('www/index.html', 'utf8').replace(/\r\n/g, '\n')
function source(name) {
  return html
    .split('<script id="' + name + '-source">')[1]
    .split('</script>')[0]
}
const scripts = readFileSync('www/route.js', 'utf8') + '\n' + source('physics')
test('browser scripts compile and match the content security policy', () => {
  const { createHash } = require('node:crypto')
  for (const name of ['engine', 'physics', 'play']) {
    const code = source(name)
    new vm.Script(code)
    assert.ok(
      html.includes(
        "'sha256-" + createHash('sha256').update(code).digest('base64') + "'",
      ),
    )
  }
})
function simulation() {
  const state = {
    distance: 4600,
    elapsed: 0,
    alert: false,
    opened: true,
    mode: 1,
    gates: [{ rotation: {} }, { rotation: {} }],
    patrol: {},
    flashBlue: {},
    flashRed: {},
    dialog: { open: false },
    $: () => ({}),
    say() {},
    hud() {},
    keys: new Set(),
    data: { car: 0, weather: 2, distance: 0 },
    models: [['', 'FWD']],
    lane: 2,
    steer: 0,
    speed: 100,
    rpm: 900,
    slide: 0,
    lastHit: -10,
    crash() {},
    props: [{}, {}, {}, {}],
    onRoad() {},
    plow: {},
  }
  vm.createContext(state)
  vm.runInContext(
    scripts + '\npositions.set([1700,2200,3200,3900]);scheduledAlert=4450',
    state,
  )
  return state
}
test('bridge blocks all lanes until automatic all-clear and lift', () => {
  const s = simulation()
  for (let i = 0; i < 20; i++) s.updateRadar(0.1)
  assert.equal(s.alert, true)
  assert.equal(s.patrol.visible, true)
  assert.equal(s.gates[0].rotation.z, 0)
  s.distance = 4773
  s.advance(0.1)
  assert.equal(s.distance, 4774)
  assert.equal(s.speed, 0)
  for (let i = 0; i < 285; i++) s.updateRadar(0.1)
  assert.equal(s.opened, true)
  assert.equal(s.patrol.visible, false)
  assert.equal(vm.runInContext('messages.length', s), 2)
  s.keys.add('KeyW')
  s.advance(0.1)
  assert.ok(s.distance > 4774)
})
test('checkpoint leaves a passable lane and free drive has no penalty', () => {
  const s = simulation()
  s.distance = 1693
  s.advance(0.1)
  assert.equal(s.distance, 1694)
  s.lane = -3
  s.speed = 50
  s.advance(0.1)
  assert.ok(s.distance > 1694)
  vm.runInContext('penaltyClock=200', s)
  assert.equal(s.fee(), 20)
  s.mode = 0
  assert.equal(s.fee(), 0)
})
test('unsteered car holds world heading while road curves away', () => {
  const s = simulation()
  s.distance = 700
  s.speed = 55
  for (let j = 0; j < 90; j++) s.advance(1 / 120)
  assert.ok(s.lane > 2.5)
  assert.ok(
    Math.abs(vm.runInContext('courseError+heading(distance)-heading(700)', s)) <
      1e-8,
  )
})
test('R backs out of deep snow without lateral movement at rest', () => {
  const s = simulation()
  s.distance = 200
  s.speed = 0
  s.lane = 6
  s.keys.add('KeyA')
  s.advance(0.1)
  assert.equal(s.lane, 6)
  s.keys.add('KeyR')
  for (let j = 0; j < 180; j++) s.advance(1 / 120)
  assert.ok(s.distance < 199)
})
test('steer through all turns at 55 km/h without touching barriers', () => {
  for (const center of [740, 940, 1340]) {
    const s = simulation()
    s.distance = center - 55
    const key = center === 740 ? 'KeyA' : 'KeyD'
    for (let j = 0; j < 1000 && s.distance < center + 52; j++) {
      s.speed = 55
      if (s.distance >= center - 44 && s.distance < center + 38) s.keys.add(key)
      else s.keys.delete(key)
      s.advance(1 / 120)
    }
    assert.ok(s.distance >= center + 52)
    assert.equal(s.lastHit, -10, 'collision near ' + center)
    assert.ok(Math.abs(vm.runInContext('courseError', s)) < 0.13)
  }
})
test('stationary steering moves only the wheels and recentres on release', () => {
  const s = simulation()
  s.distance = 240
  s.speed = 0
  s.keys.add('KeyA')
  for (let i = 0; i < 120; i++) s.advance(1 / 120)
  assert.ok(
    vm.runInContext(
      'steerAngle < -.2 && yawRate === 0 && courseError === 0',
      s,
    ),
  )
  s.keys.clear()
  for (let i = 0; i < 120; i++) s.advance(1 / 120)
  assert.ok(
    vm.runInContext(
      'steerAngle === 0 && yawRate === 0 && courseError === 0',
      s,
    ),
  )
  assert.equal(s.distance, 240)
})

test('all three icy turns are passable at the posted 35 km/h', () => {
  for (const center of [740, 940, 1340]) {
    const s = simulation()
    s.distance = center - 55
    s.data.weather = 1
    for (let j = 0; j < 1800 && s.distance < center + 52; j++) {
      s.speed = 35
      if (s.distance >= center - 44 && s.distance < center + 38)
        s.keys.add(center === 740 ? 'KeyA' : 'KeyD')
      else s.keys.clear()
      s.advance(1 / 120)
    }
    assert.ok(s.distance >= center + 52)
    assert.equal(s.lastHit, -10)
    assert.ok(Math.abs(vm.runInContext('courseError', s)) < 0.13)
  }
})

test('countersteering reverses wheel direction within 120 ms at 55 km/h', () => {
  const s = simulation()
  s.distance = 200
  function press(key, frames) {
    s.keys.clear()
    s.keys.add(key)
    for (let i = 0; i < frames; i++) {
      s.speed = 55
      s.advance(1 / 120)
    }
    return vm.runInContext('steerAngle', s)
  }
  assert.ok(press('KeyA', 24) < -0.03)
  assert.ok(press('KeyD', 14) > 0.005)
})
test('clean overtake requires complete clearance, scores once and excludes oncoming traffic', () => {
  for (const v of [10, -10]) {
    const s = simulation()
    s.distance = 100
    s.lane = -1
    s.speed = 100
    vm.runInContext(
      'carsOnRoad.splice(0,carsOnRoad.length,{d:108,lane:2.95,v:' + v + '})',
      s,
    )
    for (let i = 0; i < 200; i++) s.advance(1 / 120)
    assert.equal(vm.runInContext('passes', s), v > 0 ? 1 : 0)
    assert.equal(vm.runInContext('crashed', s), false)
  }
})
test('traffic contact ends a run without rewarding an overtake', () => {
  const s = simulation()
  s.distance = 121.39
  s.speed = 90
  s.advance(1 / 120)
  assert.equal(vm.runInContext('crashed', s), true)
  assert.equal(vm.runInContext('passes', s), 0)
})
test('bridge auto-stop does not trigger a crash', () => {
  const s = simulation()
  s.distance = 4773.95
  s.opened = false
  s.advance(1 / 120)
  assert.equal(s.speed, 0)
  assert.equal(vm.runInContext('crashed', s), false)
})
