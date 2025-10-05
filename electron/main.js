const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

// Console logging for debugging
console.log('🚀 Electron Main Process Started');
console.log('📁 Current Directory:', __dirname);
console.log('📁 App Path:', app.getAppPath());
console.log('🔧 Electron Version:', process.versions.electron);
console.log('🔧 Node Version:', process.versions.node);
console.log('🔧 Chrome Version:', process.versions.chrome);
console.log('💻 Platform:', process.platform);
console.log('🏗️ Architecture:', process.arch);

let mainWindow;

async function createWindow() {
  console.log('🪟 Creating main window...');
  console.log('📦 App is packaged:', app.isPackaged);
  console.log('🌍 NODE_ENV:', process.env.NODE_ENV);
  
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    title: 'Hisas Online Editor',
    icon: path.join(__dirname, '..', 'public', 'logo.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      devTools: false, // Completely disable dev tools
      webSecurity: true,
      allowRunningInsecureContent: false,
      experimentalFeatures: false
    },
    show: true,
    center: true,
    resizable: true,
    minimizable: true,
    maximizable: true,
    closable: true,
    alwaysOnTop: false,
    skipTaskbar: false
  });

  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  console.log('🔍 Development mode detected:', isDev);
  
  if (isDev) {
    console.log('🛠️ Running in development mode');
    // Wait for Next.js dev server to be ready
    const loadDevServer = async () => {
      const tryPorts = [3000, 3001, 3002, 3003];
      
      for (const port of tryPorts) {
        try {
          console.log(`Trying to connect to http://localhost:${port}`);
          await mainWindow.loadURL(`http://localhost:${port}`);
          console.log(`Successfully connected to port ${port}`);
          return true;
        } catch (error) {
          console.log(`Port ${port} not available: ${error.message}`);
        }
      }
      return false;
    };

    // Try to load with retries
    let retries = 10;
    let loaded = false;
    
    while (retries > 0 && !loaded) {
       loaded = await loadDevServer();
       if (!loaded) {
         console.log(`Retrying in 2 seconds... (${retries} attempts left)`);
         await new Promise(resolve => setTimeout(resolve, 2000));
         retries--;
       }
     }
     
     if (!loaded) {
       console.error('Could not connect to Next.js dev server after multiple attempts');
       // Show error dialog
       const { dialog } = require('electron');
       dialog.showErrorBox('خطأ في الاتصال', 'لا يمكن الاتصال بخادم التطوير. تأكد من تشغيل npm run dev أولاً.');
     } else {
        console.log('Successfully loaded development server');
      }
     
     // Developer tools removed for security
  } else {
    // Production mode - load from built files only
    console.log('🏭 Running in production mode');
    console.log('📁 __dirname:', __dirname);
    console.log('📁 process.cwd():', process.cwd());
    
    const indexPath = path.join(__dirname, '../out/index.html');
    console.log('🎯 Target index path:', indexPath);
    console.log('📂 Checking if file exists...');
    
    if (fs.existsSync(indexPath)) {
      await mainWindow.loadFile(indexPath);
      console.log('Production build loaded successfully');
    } else {
      console.error('Production build not found at:', indexPath);
      const { dialog } = require('electron');
      dialog.showErrorBox(
        'ملف غير موجود', 
        'لم يتم العثور على ملفات الإنتاج. يرجى تشغيل npm run build أولاً.\n\nProduction files not found. Please run npm run build first.'
      );
      app.quit();
    }
  }

  // Prevent developer tools from being opened
  mainWindow.webContents.on('before-input-event', (event, input) => {
    // Block F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U
    if (input.key === 'F12' || 
        (input.control && input.shift && (input.key === 'I' || input.key === 'J')) ||
        (input.control && input.key === 'U')) {
      event.preventDefault();
    }
  });

  // Prevent context menu (right-click menu)
  mainWindow.webContents.on('context-menu', (event) => {
    event.preventDefault();
  });

  // Block any attempt to open dev tools
  mainWindow.webContents.on('devtools-opened', () => {
    mainWindow.webContents.closeDevTools();
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC handlers for file operations
ipcMain.handle('select-videos', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile', 'multiSelections'],
    filters: [
      {
        name: 'Video Files',
        extensions: ['mp4', 'mov', 'avi', 'mkv', 'wmv', 'flv', 'webm']
      }
    ]
  });

  if (!result.canceled) {
    return result.filePaths;
  }
  return [];
});

ipcMain.handle('save-json', async (event, data, directory) => {
  try {
    const jsonPath = path.join(directory, 'video_extracts.json');
    fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2));
    return { success: true, filePath: jsonPath };
  } catch (error) {
    return { success: false, message: error.message };
  }
});

// معالج اختيار المجلد
ipcMain.handle('select-directory', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  });

  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

// معالج الحصول على المجلد الحالي
ipcMain.handle('get-current-directory', async () => {
  return process.cwd();
});