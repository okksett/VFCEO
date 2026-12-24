// VFCEO — Venezuela Freestyle CEO (Mod autorizado de FMS CEO por Medster/@MedsterRM)
const { app, BrowserWindow, shell, Menu, session } = require('electron');
const path = require('path');

function create(){
  const win = new BrowserWindow({
    width: 1366, height: 860, minWidth: 360, minHeight: 540,
    backgroundColor: '#141114', title: 'VFCEO — Venezuela Freestyle CEO',
    icon: path.join(__dirname, 'build', 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true }
  });
  Menu.setApplicationMenu(null);
  // los enlaces externos (perfil de X) se abren en el navegador normal
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (/^https?:/.test(url)) { e.preventDefault(); shell.openExternal(url); } });
  win.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(() => {
  // YouTube rechaza el video embebido (error 153) si la página file:// no envía Referer
  session.defaultSession.webRequest.onBeforeSendHeaders({ urls: ['https://www.youtube.com/*'] }, (details, done) => {
    done({ requestHeaders: { ...details.requestHeaders, Referer: 'https://com.vfceo.mod.fmsceo' } });
  });
  create();
});
app.on('window-all-closed', () => app.quit());
