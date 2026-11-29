import { contextBridge, ipcRenderer } from "electron";

export interface DesktopBridge {
  readonly request: (input: unknown) => Promise<unknown>;
  readonly sandboxed: boolean;
  readonly electron: string | undefined;
}
contextBridge.exposeInMainWorld("documentManagement", Object.freeze({
  request: async (input: unknown): Promise<unknown> => await ipcRenderer.invoke("lmu-document-management/v1", input),
  sandboxed: process.sandboxed,
  electron: process.versions.electron,
} satisfies DesktopBridge));
