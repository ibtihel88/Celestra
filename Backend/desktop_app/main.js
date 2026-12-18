const { app, BrowserWindow } = require("electron");

function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 700
  });

  win.loadFile("index.html");

  // IMPORTANT: open dev tools so we see errors
  win.webContents.openDevTools();
}

app.whenReady().then(() => {
  createWindow();
});
