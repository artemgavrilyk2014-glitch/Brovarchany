const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
test('Blender scenery has valid triangles and palette indices', () => {
  const city = JSON.parse(readFileSync('www/city.js', 'utf8').split('=')[1])
  for (const id of [
    'terminal',
    'residence',
    'tower',
    'shop',
    'diner',
    'park',
    'station',
    'spruce',
    'pylon',
    'shelter',
  ]) {
    const [positions, colors, faces] = city[id]
    assert.ok(positions.length > 0 && positions.length % 3 === 0)
    assert.ok(faces.length > 0 && faces.length % 4 === 0)
    for (let j = 0; j < faces.length; j++) {
      const n = faces[j]
      assert.ok(
        Number.isInteger(n) &&
          n >= 0 &&
          n < (j % 4 === 3 ? colors.length : positions.length / 3),
      )
    }
  }
})
test('driver hand mesh contains finite positions and complete triangles', () => {
  const [xyz, indices] = JSON.parse(
    readFileSync('www/grip.js', 'utf8').split('=')[1],
  )
  assert.ok(
    xyz.length > 0 && xyz.length % 3 === 0 && xyz.every(Number.isFinite),
  )
  assert.ok(indices.length > 0 && indices.length % 3 === 0)
  assert.ok(
    indices.every((i) => Number.isInteger(i) && i >= 0 && i < xyz.length / 3),
  )
})
