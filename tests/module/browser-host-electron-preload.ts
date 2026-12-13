import { contextBridge } from "electron";

contextBridge.exposeInMainWorld("lmuElectron", Object.freeze({
  sandboxed: process.sandboxed, contextIsolated: process.contextIsolated,
  electron: process.versions.electron, node: process.versions.node, chromium: process.versions.chrome,
}));
