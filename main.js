const { app, BrowserWindow, ipcMain, protocol, net } = require('electron')
const { pathToFileURL } = require('node:url')
const origin = 'brovarchany://game'
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'brovarchany',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      stream: true,
    },
  },
])
const fs = require('node:fs'),
  path = require('node:path'),
  migrate = require('./www/save')
const dir = path.join(app.getPath('appData'), 'Brovarchany')
const file = path.join(dir, 'save_data.json')
fs.mkdirSync(dir, { recursive: true })
app.setPath('userData', dir)
function load() {
  let error
  for (const name of [file, file + '.bak']) {
    try {
      return migrate(JSON.parse(fs.readFileSync(name, 'utf8')))
    } catch (e) {
      if (e.code !== 'ENOENT') error = e
    }
  }
  if (error) throw error
  return migrate()
}
function checkFrame(event) {
  if (
    event.senderFrame !== event.sender.mainFrame ||
    event.senderFrame.url !== origin + '/index.html'
  )
    throw Error('Недоступний канал')
}
ipcMain.handle('progress:load', (event) => {
  checkFrame(event)
  return load()
})
ipcMain.handle('progress:save', (event, data) => {
  checkFrame(event)
  const json = JSON.stringify(migrate(data))
  if (json.length > 1000000) throw Error('Завеликий сейв')
  fs.writeFileSync(file + '.tmp', json, { flush: true })
  if (fs.existsSync(file)) {
    let valid = false
    try {
      migrate(JSON.parse(fs.readFileSync(file, 'utf8')))
      valid = true
    } catch {}
    if (valid) fs.copyFileSync(file, file + '.bak')
  }
  fs.renameSync(file + '.tmp', file)
})
if (!app.requestSingleInstanceLock()) app.quit()
else
  app.whenReady().then(() => {
    const root = path.join(__dirname, 'www')
    protocol.handle('brovarchany', (request) => {
      const url = new URL(request.url)
      const name = decodeURIComponent(url.pathname).slice(1)
      if (
        url.host !== 'game' ||
        !/^[a-zA-Z0-9_/.-]+$/.test(name) ||
        name.split('/').includes('..')
      )
        return new Response('', { status: 404 })
      return net.fetch(pathToFileURL(path.join(root, name)).href)
    })
    const win = new BrowserWindow({
      width: 1440,
      height: 900,
      autoHideMenuBar: true,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        sandbox: true,
        contextIsolation: true,
        nodeIntegration: false,
      },
    })
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
    win.webContents.on('will-navigate', (e) => e.preventDefault())
    win.loadURL(origin + '/index.html')
  })
app.on('window-all-closed', () => app.quit())
