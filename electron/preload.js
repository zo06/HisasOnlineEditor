const { contextBridge, ipcRenderer } = require('electron');

// Security: Disable debugging and developer tools
window.addEventListener('DOMContentLoaded', () => {
  // Disable right-click context menu
  document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    return false;
  });

  // Disable F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U
  document.addEventListener('keydown', (e) => {
    if (e.key === 'F12' || 
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J')) ||
        (e.ctrlKey && e.key === 'U')) {
      e.preventDefault();
      return false;
    }
  });

  // Disable text selection for security
  document.addEventListener('selectstart', (e) => {
    e.preventDefault();
    return false;
  });

  // Disable drag and drop for security
  document.addEventListener('dragstart', (e) => {
    e.preventDefault();
    return false;
  });
});

contextBridge.exposeInMainWorld('electronAPI', {
  selectVideos: () => ipcRenderer.invoke('select-videos'),
  selectDirectory: () => ipcRenderer.invoke('select-directory'),
  getCurrentDirectory: () => ipcRenderer.invoke('get-current-directory'),
  saveJson: (data, directory) => ipcRenderer.invoke('save-json', data, directory)
});