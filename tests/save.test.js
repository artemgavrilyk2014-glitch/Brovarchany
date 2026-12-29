const test = require('node:test'),
  assert = require('node:assert/strict'),
  migrate = require('../www/save')
test('legacy garage and cash survive two upgrades', () => {
  const next = migrate({ saveVersion: 1, cash: 400, cars: [0, 3] })
  assert.equal(next.money, 400)
  assert.deepEqual(next.garage, [0, 3])
  assert.deepEqual(migrate(JSON.parse(JSON.stringify(next))), next)
})
test('reject invalid saves', () => {
  assert.throws(() => migrate({ saveVersion: 3 }))
  assert.throws(() => migrate({ garage: 'oops' }))
})
test('import rejects invalid models, colors and balances', () => {
  for (const item of [
    { car: 10 },
    { paint: 42 },
    { garage: [-1] },
    { money: -2 },
    { distance: Infinity },
  ])
    assert.throws(() => migrate(item))
})
test('v2 saves default to night and preserve the selected time and record', () => {
  const s = migrate({ money: 450, garage: [0, 7], saveVersion: 2 })
  assert.equal(s.daylight, 4)
  assert.deepEqual(migrate({ ...s, daylight: 0, record: 130 }), {
    ...s,
    daylight: 0,
    record: 130,
  })
  assert.throws(() => migrate({ ...s, daylight: 6 }))
})
