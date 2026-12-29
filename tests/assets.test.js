const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync, existsSync } = require('node:fs')
const { createHash } = require('node:crypto')
const entries = require('../assets.json')
test('packaged assets match their pinned digests and GLBs have independent wheel nodes', () => {
  assert.equal(entries.filter((e) => e.file.endsWith('.glb')).length, 5)
  for (const entry of entries) {
    const name = 'www/' + entry.file
    if (!existsSync(name) && !process.env.CI) continue
    const content = readFileSync(name)
    assert.equal(
      createHash('sha256').update(content).digest('hex'),
      entry.sha256,
      entry.file,
    )
    if (!entry.file.endsWith('.glb')) continue
    assert.equal(content.toString('ascii', 0, 4), 'glTF')
    const glb = JSON.parse(
      content.toString('utf8', 20, 20 + content.readUInt32LE(12)),
    )
    assert.equal(
      glb.nodes.filter((n) => /^wheel-(front|back)-(left|right)$/.test(n.name))
        .length,
      4,
    )
  }
})
