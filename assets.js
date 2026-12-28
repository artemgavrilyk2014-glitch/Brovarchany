const { createHash } = require('node:crypto')
async function download() {
  const res = await fetch(
    'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
  )
  const data = Buffer.from(await res.arrayBuffer())
  if (
    createHash('sha256').update(data).digest('hex') !==
    '9274bbcec8d96168626c732b5d31c775aa8cfb7eaa0599bec0c175908a2c1ce2'
  )
    throw Error('Invalid Three.js r128')
  require('node:fs').writeFileSync('www/three.min.js', data)
}
download()
