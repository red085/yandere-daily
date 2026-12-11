import { contextBridge, ipcRenderer } from 'electron';

export interface ElectronAPI {
  loadState: () => Promise<unknown | null>;
  saveState: (payload: unknown) => Promise<boolean>;
  showNotification: (title: string, body: string) => Promise<boolean>;
  platform: string;
}

const api: ElectronAPI = {
  loadState: () => ipcRenderer.invoke('store:load'),
  saveState: (payload: unknown) => ipcRenderer.invoke('store:save', payload),
  showNotification: (title: string, body: string) =>
    ipcRenderer.invoke('notify:show', title, body),
  platform: process.platform,
};

contextBridge.exposeInMainWorld('electronAPI', api);
