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
