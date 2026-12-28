const { test } = require('node:test'),
  assert = require('node:assert/strict')
const {
  navigation,
  heading,
  surfaceAt,
  acceleration,
  routeX,
  routeZ,
  stops,
} = require('../www/route')
test('turns match navigator and centreline', () => {
  assert.match(navigation(700), /Наліво.*McDonald/)
  assert.match(navigation(910), /Направо.*VARUS/)
  assert.match(navigation(1310), /Направо.*КИЇВ/)
  assert.equal(heading(805), -Math.PI / 2)
  assert.equal(heading(1060), 0)
  assert.equal(heading(1500), Math.PI / 2)
  assert.equal(stops.at(-1)[0], 5880)
  for (let i = 1; i <= 5880; i++)
    assert.ok(
      Math.abs(
        Math.hypot(routeX[i] - routeX[i - 1], routeZ[i] - routeZ[i - 1]) - 1,
      ) < 1e-8,
    )
})
test('winter traction and braking', () => {
  assert.deepEqual(
    [
      surfaceAt(10, 2, 2, false),
      surfaceAt(10, 2, 2, true),
      surfaceAt(10, 5, 2, false),
      surfaceAt(10, 6, 2, false),
    ],
    [0, 1, 2, 3],
  )
  assert.ok(
    acceleration(45, 'AWD', 1, true, false, false) >
      acceleration(45, 'RWD', 1, true, false, false),
  )
  assert.ok(
    acceleration(45, 'FWD', 0, false, true, false) <
      acceleration(45, 'FWD', 1, false, true, false),
  )
  assert.ok(
    acceleration(45, 'AWD', 2, false, false, true) <
      acceleration(45, 'AWD', 2, false, false, false),
  )
})
