'use strict'
const path = require('node:path')
const { app, BrowserWindow, Menu, ipcMain, session, shell, dialog, screen } = require('electron')

const links = new Set([
  'https://t.me/revazzstreams',
  'https://t.me/artem_revazz',
  'https://irbis-nbuv.gov.ua/dlib/item/0000022',
  'https://www.tiktok.com/@molwezzo_game',
  'https://www.openstreetmap.org/copyright',
  'https://data.humdata.org/dataset/cod-ab-ukr',
  'https://creativecommons.org/licenses/by/3.0/igo/',
  'https://creativecommons.org/licenses/by/4.0/',
  'https://openmaptiles.org/',
  'https://openfreemap.org/',
  'https://github.com/tilezen/joerd/blob/master/docs/attribution.md'
])
app.setName('Brovarchany 2.6')
// Maintain Review saves when a new version is extracted in a different folder.
const profile=path.join(app.getPath('appData'),'Brovarchany')
require('node:fs').mkdirSync(profile,{recursive:true})
app.setPath('userData',profile)
app.setPath('sessionData',profile)
const title = 'БРОВАРЧАНИ'
let win
function restore() {
  if (!win || win.isDestroyed()) return
  if (win.isMinimized()) win.restore()
  win.show()
  win.focus()
}
function fail(message) {
  dialog.showErrorBox(title, message)
  app.quit()
}
async function start() {
  Menu.setApplicationMenu(null)
  if (process.platform === 'win32') app.setAppUserModelId('ua.revazz.Brovarchany')
  const local = session.defaultSession
  local.setPermissionRequestHandler((_contents, _permission, cb) => cb(false))
  local.setPermissionCheckHandler(() => false)
  local.webRequest.onBeforeRequest({ urls: ['http://*/*','https://*/*','ws://*/*','wss://*/*'] },
    (_details, decide) => decide({cancel:true}))
  local.on('will-download', event => event.preventDefault())
  const area = screen.getPrimaryDisplay().workAreaSize
  win = new BrowserWindow({
    width: Math.min(1440, area.width), height: Math.min(855, area.height),
    minWidth: 720, minHeight: 420,
    title, frame:false, show:false, backgroundColor:'#07101d', autoHideMenuBar:true,
    icon:path.join(__dirname, 'icon.png'),
    webPreferences: {
      preload:path.join(__dirname,'preload.cjs'),sandbox:true, contextIsolation:true, nodeIntegration:false,
      autoplayPolicy:'no-user-gesture-required', webSecurity:true, webviewTag:false, spellcheck:false,
      devTools:false, allowRunningInsecureContent:false, navigateOnDragDrop:false
    }
  })
  const page = win.webContents
  page.on('page-title-updated', (event, label) => {
    event.preventDefault()
    win.setTitle(label.startsWith('Brovarchany') ? 'Brovarchany 2.6' : title)
  })
  let mode=0,last=0
  let bounds={width:Math.min(1410,Math.round(area.width*.90)),height:Math.min(840,Math.round(area.height*.88))}
  function setMode(m){
    if(![0,1,2].includes(m)||win.isDestroyed())return
    if(mode!==m){
      if(mode===0)bounds=win.getNormalBounds()
      if(mode!==2)last=mode
      const monitor=screen.getDisplayMatching(win.getBounds())
      if(m===2){win.setResizable(true);win.setFullScreen(true)}
      else{
        if(win.isFullScreen())win.setFullScreen(false)
        if(win.isMaximized())win.unmaximize()
        win.setResizable(true)
        win.setBounds(m===1?monitor.bounds:bounds)
        if(m===1)win.setResizable(false)
      }
      mode=m
    }
    page.send('lab:mode',mode)
  }
  let exporting=false
  ipcMain.handle('lab:backup',async (e,raw)=>{
    if(exporting||e.sender!==page||e.senderFrame!==page.mainFrame||typeof raw!=='string'||Buffer.byteLength(raw,'utf8')>250000)return false
    exporting=true
    try{
      const data=JSON.parse(raw)
      if(data.game!=='MOKRIANY'||data.schema!==22||data.profile?.length!==5||data.profile[0]?.test)return false
      const choice=await dialog.showSaveDialog(win,{defaultPath:'Brovarchany-'+new Date().toISOString().slice(0,10)+'.json',filters:[{name:'Brovarchany',extensions:['json']}]})
      if(choice.canceled||!choice.filePath?.toLowerCase().endsWith('.json'))return false
      await require('node:fs/promises').writeFile(choice.filePath,JSON.stringify(data),{mode:0o600})
      return true
    }finally{exporting=false}
  })
  ipcMain.on('lab:window',(event,cmd)=>{
    if(event.sender!==page || event.senderFrame!==page.mainFrame)return
    if(cmd==='quit')app.quit()
    else if(cmd==='min')win.minimize()
    else setMode(cmd)
  })
  page.on('will-navigate', event => event.preventDefault())
  page.on('will-attach-webview', event => event.preventDefault())
  page.setWindowOpenHandler(({url}) => {
    if (links.has(url)) shell.openExternal(url).catch(() => {})
    return { action:'deny' }
  })
  page.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return
    if (input.key==='F11' || (input.alt && input.key==='Enter')) {
      event.preventDefault()
      if (!input.isAutoRepeat) setMode(mode===2?last:2)
    }
  })
  page.on('render-process-gone', (_event, info) => {
    if (info.reason !== 'clean-exit' && !win.isDestroyed())
      fail('Рендерер гри зупинився. Відкрийте гру знову та виберіть нижчу якість графіки.\nGame renderer stopped. Restart and select a lower graphics preset.')
  })
  win.once('ready-to-show', () => {if(mode===0){win.setSize(bounds.width,bounds.height);win.center()} win.show()})
  const offline=path.join(__dirname,'index.html')
  await win.loadURL('data:text/html;charset=utf-8,'+encodeURIComponent('<body style="margin:0;display:grid;place-items:center;background:#07101d;color:white;font:20px system-ui"><div style="text-align:center"><b style="color:#ffd28c;font-size:32px">БРОВАРЧАНИ</b><p id="status">Перевіряємо оновлення…</p></div>'))
  const game=await require('./auto.cjs').launch(profile,offline,msg=>{if(!win.isDestroyed())page.executeJavaScript('document.getElementById("status").textContent='+JSON.stringify(msg)).catch(()=>{})})
  if(!win.isDestroyed())await win.loadFile(game).catch(()=>win.loadFile(offline))
}
if (process.platform === 'win32' && !app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance',restore)
  app.on('window-all-closed', () => app.quit())
  app.whenReady().then(start).catch(() =>
    fail('Не вдалося запустити гру. Перевірте, чи всі файли розпаковано в одну папку.\nCannot start. Extract all files together.'))
}

