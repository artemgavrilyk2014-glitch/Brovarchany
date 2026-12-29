const { createHash } = require('node:crypto')
const { execFileSync } = require('node:child_process')
const { mkdir, readFile, writeFile } = require('node:fs/promises')
const { dirname, join } = require('node:path')
const download = require('node:util').promisify(
  require('node:child_process').execFile,
)
const manifest = require('./assets.json')
const verify = (bytes, entry) =>
  createHash('sha256').update(bytes).digest('hex') === entry.sha256
async function install(entry) {
  const output = join('www', entry.file)
  await mkdir(dirname(output), { recursive: true })
  if (
    !process.argv.includes('--refresh') &&
    verify(await readFile(output).catch(() => Buffer.alloc(0)), entry)
  )
    return
  let last
  for (let i = 0; i < 3; i++) {
    try {
      const { stdout: raw } = await download(
        process.platform === 'win32' ? 'curl.exe' : 'curl',
        ['-fsSL', '--proto', '=https', '--max-time', '35', entry.url],
        { encoding: 'buffer', maxBuffer: 24 << 20 },
      )
      const bytes = entry.member
        ? execFileSync(
            process.platform === 'win32' ? 'python' : 'python3',
            [
              '-c',
              'import io,sys,zipfile;sys.stdout.buffer.write(zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read())).read(sys.argv[1]))',
              entry.member,
            ],
            { input: raw, maxBuffer: 8 << 20 },
          )
        : raw
      if (!verify(bytes, entry)) throw Error('SHA256 mismatch')
      await writeFile(output, bytes)
      console.log('OK', output)
      return
    } catch (e) {
      last = e
      await new Promise((resolve) => setTimeout(resolve, 500 * (i + 1)))
    }
  }
  const mirror = await readFile(join('mirrors', entry.file)).catch(() => null)
  if (!mirror || !verify(mirror, entry))
    throw Error(entry.file + ': ' + last.message, { cause: last })
  console.warn('Verified local mirror', entry.file, last.message)
  await writeFile(output, mirror)
}
async function prepare() {
  for (let i = 0; i < manifest.length; i += 6)
    await Promise.all(manifest.slice(i, i + 6).map(install))
}
prepare().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
