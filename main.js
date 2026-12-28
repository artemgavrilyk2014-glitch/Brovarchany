const { app, BrowserWindow, ipcMain } = require('electron')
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
ipcMain.handle('load', load)
ipcMain.handle('save', (_, data) => {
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
    win.loadFile('www/index.html')
  })
app.on('window-all-closed', () => app.quit())
