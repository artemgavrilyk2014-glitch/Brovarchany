const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const vm = require('node:vm')
const scripts = ['route', 'trip']
  .map((name) => readFileSync('www/' + name + '.js', 'utf8'))
  .join('\n')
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
