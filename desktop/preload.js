const { contextBridge, ipcRenderer, webUtils } = require('electron');
contextBridge.exposeInMainWorld('ziwuAPI', {
  isDesktop: true,
  setClickable: on => ipcRenderer.send('clickable', !!on)
});
contextBridge.exposeInMainWorld('deskAPI', {
  scan: opts => ipcRenderer.invoke('desk:scan', opts),
  organize: items => ipcRenderer.invoke('desk:organize', items),
  undo: () => ipcRenderer.invoke('desk:undo'),
  listFolder: dirName => ipcRenderer.invoke('desk:listFolder', dirName),
  openFolder: dirName => ipcRenderer.invoke('desk:openFolder', dirName),
  meta: () => ipcRenderer.invoke('desk:meta'),
  scatterList: () => ipcRenderer.invoke('desk:scatterList'),
  dropIn: (dirName, paths) => ipcRenderer.invoke('desk:dropIn', dirName, paths),
  moveBetween: (fromDir, name, toDir) => ipcRenderer.invoke('desk:moveBetween', fromDir, name, toDir),
  moveBack: (fromDir, name) => ipcRenderer.invoke('desk:moveBack', fromDir, name),
  openFile: (dirName, name) => ipcRenderer.invoke('desk:openFile', dirName, name),
  rename: (dirName, oldName, newName) => ipcRenderer.invoke('desk:rename', dirName, oldName, newName),
  startMenuApps: () => ipcRenderer.invoke('desk:startMenuApps'),
  addApp: src => ipcRenderer.invoke('desk:addApp', src),
  sendStartMenu: (dirName, name) => ipcRenderer.invoke('desk:sendStartMenu', dirName, name),
  pathForFile: f => { try { return webUtils.getPathForFile(f); } catch (e) { return (f && f.path) || ''; } },
  setDragMode: on => ipcRenderer.send('drag-mode', !!on),
  sysIcons: hide => ipcRenderer.invoke('sys:icons', hide),
  sysIconsState: () => ipcRenderer.invoke('sys:iconsState'),
  openShell: which => ipcRenderer.invoke('sys:openShell', which)
});
