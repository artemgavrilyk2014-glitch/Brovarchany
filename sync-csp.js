const { readFileSync, writeFileSync } = require('node:fs')
const { createHash } = require('node:crypto')
const path = 'www/index.html'
const page = readFileSync(path, 'utf8').replace(/\r\n/g, '\n')
const tags = [...page.matchAll(/<script id="[\w-]+">([\s\S]*?)<\/script>/g)]
const hashes = tags.map(
  ([, code]) =>
    "'sha256-" + createHash('sha256').update(code).digest('base64') + "'",
)
if (!tags.length || !page.includes("script-src 'self' "))
  throw Error('Missing inline scripts or CSP')
writeFileSync(
  path,
  page.replace(
    /script-src 'self' [^;]+;/,
    "script-src 'self' " + hashes.join(' ') + ';',
  ),
)
