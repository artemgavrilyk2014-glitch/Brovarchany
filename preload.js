const { contextBridge, ipcRenderer } = require('electron')
if (process.isMainFrame)
  contextBridge.exposeInMainWorld(
    'disk',
    Object.freeze({
      load: () => ipcRenderer.invoke('progress:load'),
      save: (state) => ipcRenderer.invoke('progress:save', state),
    }),
  )
