export interface ElectronAPI {
  selectVideos: () => Promise<string[]>;
  selectDirectory: () => Promise<string | null>;
  getCurrentDirectory: () => Promise<string>;
  saveJson: (data: object, directory: string) => Promise<{ success: boolean; filePath?: string; message?: string }>;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}