const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('disk', {
  load: () => ipcRenderer.invoke('load'),
  save: (data) => ipcRenderer.invoke('save', data),
})
