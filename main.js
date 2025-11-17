const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

function createWindow() {
    const iconPath = process.platform === 'win32'
        ? path.join(__dirname, 'public/assets/app-icon.ico')
        : process.platform === 'darwin'
            ? path.join(__dirname, 'public/assets/app-icon.icns')
            : path.join(__dirname, 'public/assets/app-icon.png');

    const win = new BrowserWindow({
        width: 600,
        height: 650,
        resizable: true,
        icon: iconPath,
        show: false,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    Menu.setApplicationMenu(null);

    win.loadFile(path.join(__dirname, 'dist/index.html'));

    // Optional: uncomment if you want dev tools
    // win.webContents.openDevTools();

    win.once('ready-to-show', () => {
        win.show();
    });
}

app.whenReady().then(() => {
    createWindow();

    const trayIcon = process.platform === 'win32'
        ? path.join(__dirname, 'public/assets/app-icon.ico')
        : process.platform === 'darwin'
            ? path.join(__dirname, 'public/assets/app-icon.icns')
            : path.join(__dirname, 'public/assets/app-icon.png');

    tray = new Tray(trayIcon);

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
