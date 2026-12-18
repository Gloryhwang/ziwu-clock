/* 子午流注 · 桌面助手 主进程 */
const { app, BrowserWindow, Tray, Menu, ipcMain, screen, nativeImage, shell } = require('electron');
const path = require('path');
const deskCore = require('./desk-core');

let win = null, tray = null;

/* ===== 桌面归档 IPC ===== */
ipcMain.handle("desk:scan", async (e, opts) => deskCore.scanDesktop(app.getPath("desktop"), !!(opts && opts.includeLnk)));
ipcMain.handle('desk:organize', async (e, items) => {
  const ops = await deskCore.organizeFiles(app.getPath('desktop'), items || []);
  await deskCore.saveUndo(path.join(app.getPath('userData'), 'undo.json'), ops);
  return { moved: ops.length };
});
ipcMain.handle('desk:undo', async () => {
  const ops = await deskCore.loadUndo(path.join(app.getPath('userData'), 'undo.json'));
  return { restored: await deskCore.undoOps(ops) };
});
ipcMain.handle('desk:listFolder', async (e, dirName) => {
  const r = await deskCore.listFolder(path.join(app.getPath('desktop'), dirName));
  if (r.missing) await require('fs').promises.mkdir(path.join(app.getPath('desktop'), dirName), { recursive: true });
  return r;
});
ipcMain.handle('desk:openFolder', async (e, dirName) => {
  const d = path.join(app.getPath('desktop'), dirName);
  await require('fs').promises.mkdir(d, { recursive: true });
  return shell.openPath(d);
});
ipcMain.handle('desk:meta', async () => ({ desktop: app.getPath('desktop'), cats: deskCore.CATS.map(c => ({ dir: c.dir, tip: c.tip })) }));
/* 让桌面立即重画：向 Progman 发 F5（桌面刷新标准偏方） */
function refreshDesktop() {
  const ps = "Add-Type -Namespace W -Name U -MemberDefinition '[DllImport(\"user32.dll\")] public static extern IntPtr FindWindow(string c, string n); [DllImport(\"user32.dll\")] public static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l);'; [W.U]::PostMessage([W.U]::FindWindow('Progman', $null), 0x100, 0x78, [IntPtr]::Zero)";
  exec(`powershell -NoProfile -WindowStyle Hidden -EncodedCommand ${Buffer.from(ps, 'utf16le').toString('base64')}`, { windowsHide: true });
}

/* ===== 界面散件层（子午流注界面即桌面）：文件实际存于 桌面\.ziwu-scatter ===== */
function resolveDir(d) { return d === '__scatter' ? path.join(app.getPath('desktop'), '.ziwu-scatter') : path.join(app.getPath('desktop'), d); }
ipcMain.handle('desk:scatterList', async () => {
  const d = path.join(app.getPath('desktop'), '.ziwu-scatter');
  await fsp.mkdir(d, { recursive: true });
  try { return (await fsp.readdir(d)).filter(n => !n.startsWith('.')); } catch (e) { return []; }
});

ipcMain.handle('desk:dropIn', async (e, dirName, paths) => {
  const target = dirName === '__scatter' ? '.ziwu-scatter' : dirName;
  const items = (paths || []).map(p => ({ path: p, dir: target }));
  const ops = await deskCore.organizeFiles(app.getPath('desktop'), items);
  await deskCore.saveUndo(path.join(app.getPath('userData'), 'undo.json'), ops);
  if (ops.length && target === '') refreshDesktop(); // 移回桌面：立即刷新桌面图标
  return { moved: ops.length };
});
ipcMain.handle('desk:moveBetween', async (e, fromDir, name, toDir) => {
  const items = [{ path: path.join(resolveDir(fromDir), name), dir: toDir === '__scatter' ? '.ziwu-scatter' : toDir }];
  const ops = await deskCore.organizeFiles(app.getPath('desktop'), items);
  await deskCore.saveUndo(path.join(app.getPath('userData'), 'undo.json'), ops);
  return { moved: ops.length };
});
ipcMain.handle('desk:moveBack', async (e, fromDir, name) => {
  const items = [{ path: path.join(resolveDir(fromDir), name), dir: '' }];
  const ops = await deskCore.organizeFiles(app.getPath('desktop'), items);
  await deskCore.saveUndo(path.join(app.getPath('userData'), 'undo.json'), ops);
  if (ops.length) refreshDesktop(); // 移回桌面：立即刷新桌面图标
  return { moved: ops.length };
});
ipcMain.handle('desk:openFile', async (e, dirName, name) => {
  const p = path.join(resolveDir(dirName), name);
  if (/\.lnk$/i.test(name)) { exec(`explorer.exe "${p}"`, { windowsHide: true }); return { ok: true }; }
  return { ok: !await shell.openPath(p) };
});
ipcMain.handle('desk:rename', async (e, dirName, oldName, newName) => {
  const d = resolveDir(dirName);
  const from = path.join(d, oldName);
  let target = newName.trim();
  if (!target || target === oldName) return { ok: true, name: oldName };
  if (!path.extname(target) && path.extname(oldName)) target += path.extname(oldName); // 忘带扩展名自动补
  let to = path.join(d, target);
  if (fs.existsSync(to)) return { ok: false, err: '同名文件已存在' };
  await fsp.rename(from, to);
  return { ok: true, name: path.basename(to) };
});

/* ===== 开始菜单应用（枚举 + 收进紫微） ===== */
const os = require('os');
const fsp = require('fs').promises;
async function walkLnk(dir, out, depth) {
  if (depth > 3) return;
  let es;
  try { es = await fsp.readdir(dir, { withFileTypes: true }); } catch (e) { return; }
  for (const en of es) {
    const p = path.join(dir, en.name);
    if (en.isDirectory()) await walkLnk(p, out, depth + 1);
    else if (en.name.toLowerCase().endsWith('.lnk')) out.push({ name: en.name.replace(/\.lnk$/i, ''), path: p });
  }
}
ipcMain.handle('desk:startMenuApps', async () => {
  const roots = [
    path.join(process.env.APPDATA || '', 'Microsoft', 'Windows', 'Start Menu', 'Programs'),
    'C:\\ProgramData\\Microsoft\\Windows\\Start Menu\\Programs'
  ];
  const out = [], seen = new Set();
  for (const root of roots) {
    const list = [];
    await walkLnk(root, list, 0);
    for (const it of list) {
      const key = it.name.toLowerCase();
      if (!seen.has(key)) { seen.add(key); out.push(it); }
    }
  }
  out.sort((a, b) => a.name.localeCompare(b.name, 'zh'));
  return out;
});
ipcMain.handle('desk:addApp', async (e, src) => {
  const sub = path.join(app.getPath('desktop'), '紫微');
  await fsp.mkdir(sub, { recursive: true });
  const base = path.basename(src);
  const to = path.join(sub, base);
  await fsp.copyFile(src, to); // 同名快捷方式直接覆盖
  return { ok: true };
});
ipcMain.handle('desk:sendStartMenu', async (e, dirName, name) => {
  const sub = path.join(process.env.APPDATA || '', 'Microsoft', 'Windows', 'Start Menu', 'Programs');
  await fsp.mkdir(sub, { recursive: true });
  const from = path.join(resolveDir(dirName), name);
  let to = path.join(sub, name);
  // 普通文件在开始菜单需要快捷方式形态：.lnk 直接复制；其余文件复制副本
  try { await fsp.copyFile(from, to); } catch (err) {
    if (err.code === 'EXDEV') { await fsp.copyFile(from, to); await fsp.unlink(from).catch(() => {}); }
    else throw err;
  }
  return { ok: true };
});

/* ===== 拖入收纳模式：全窗口非穿透 ===== */
let dragMode = false;
ipcMain.on('drag-mode', (e, on) => {
  dragMode = !!on;
  if (win) {
    win.setIgnoreMouseEvents(!dragMode, { forward: !dragMode });
    if (dragMode) win.blur(); // 主动失焦：让用户能通过任务栏激活资源管理器（z-order 升到我们之上）
  }
});

/* ===== 系统图标（此电脑/回收站） ===== */
const { exec } = require('child_process');
const REG_KEY = 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\HideDesktopIcons\\NewStart';
const ICON_CLSIDS = ['{20D04FE0-3AEA-1069-A2D8-08002B30309D}', '{645FF040-5081-101B-9F08-00AA002F954E}']; // 此电脑/回收站
function reg(args) {
  return new Promise(res => exec(`reg ${args}`, { windowsHide: true }, (err, stdout) => res({ err, stdout: String(stdout || '') })));
}
ipcMain.handle('sys:icons', async (e, hide) => {
  const v = hide ? 1 : 0;
  for (const c of ICON_CLSIDS) await reg(`add "${REG_KEY}" /v "${c}" /t REG_DWORD /d ${v} /f`);
  await new Promise(r => exec('taskkill /f /im explorer.exe', { windowsHide: true }, () => r()));
  await new Promise(r => setTimeout(r, 600));
  exec('explorer.exe', { windowsHide: true });
  return { ok: true };
});
ipcMain.handle('sys:iconsState', async () => {
  for (const c of ICON_CLSIDS) {
    const r = await reg(`query "${REG_KEY}" /v "${c}"`);
    if (r.err || !/0x1\b/.test(r.stdout)) return { hidden: false };
  }
  return { hidden: true };
});
ipcMain.handle('sys:openShell', async (e, which) => {
  const target = which === 'recycle' ? 'shell:RecycleBinFolder' : 'shell:MyComputerFolder';
  exec(`explorer.exe "${target}"`, { windowsHide: true });
  return { ok: true };
});

function fitScreen() {
  const wa = screen.getPrimaryDisplay().workArea; // 工作区=扣除任务栏，底部任务栏保持可见可点
  win.setBounds({ x: wa.x, y: wa.y, width: wa.width, height: wa.height });
}

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workArea;
  win = new BrowserWindow({
    x: 0, y: 0, width, height,
    frame: false, transparent: true, resizable: false, movable: false,
    skipTaskbar: true, hasShadow: false, show: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false
    }
  });
  win.setMenuBarVisibility(false);
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.once('ready-to-show', () => { win.show(); fitScreen(); });
  win.webContents.on('console-message', (e, lv, msg) => { if (lv >= 2) console.error('[renderer]', msg); });
  win.setIgnoreMouseEvents(true, { forward: true }); // 默认鼠标穿透，渲染层按需唤回
  screen.on('display-metrics-changed', fitScreen);
}

ipcMain.on('clickable', (e, on) => { if (win && !dragMode) win.setIgnoreMouseEvents(!on, { forward: true }); });

function createTray() {
  const icon = nativeImage.createFromPath(path.join(__dirname, 'assets', 'tray.png'));
  tray = new Tray(icon.resize({ width: 22, height: 22 }));
  tray.setToolTip('子午流注 · 桌面助手');
  const menu = Menu.buildFromTemplate([
    { label: '显示 / 隐藏', click: () => { win.isVisible() ? win.hide() : win.show(); } },
    { label: '开机自启', type: 'checkbox', checked: app.getLoginItemSettings().openAtLogin,
      click: m => app.setLoginItemSettings({ openAtLogin: m.checked }) },
    { type: 'separator' },
    { label: '退出', click: () => app.quit() }
  ]);
  tray.setContextMenu(menu);
  tray.on('click', () => { win.isVisible() ? win.hide() : win.show(); });
}

app.whenReady().then(() => { createWindow(); createTray(); });
app.on('window-all-closed', () => app.quit());
