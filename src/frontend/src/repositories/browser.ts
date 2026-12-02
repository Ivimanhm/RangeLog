import type { AppData } from "@/models";
import type { AppRepository } from "./contract";
const empty = (): AppData => ({ sessions: [], preferences: {} });
let db: Promise<IDBDatabase> | undefined;
function database() {
  return (db ??= new Promise((resolve, reject) => {
    const r = indexedDB.open("rangelog-preview", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("state");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  }));
}
async function browserRead(): Promise<AppData> {
  const d = await database();
  return new Promise((resolve, reject) => {
    const r = d.transaction("state").objectStore("state").get("app");
    r.onsuccess = () => resolve(r.result ?? empty());
    r.onerror = () => reject(r.error);
  });
}
async function browserWrite(data: AppData) {
  const d = await database();
  return new Promise<void>((resolve, reject) => {
    const t = d.transaction("state", "readwrite");
    t.objectStore("state").put(data, "app");
    t.oncomplete = () => resolve();
    t.onerror = () => reject(t.error);
  });
}
// Serializar también el adaptador de navegador evita perder cambios concurrentes.
let queue: Promise<unknown> = Promise.resolve();
function mutate(fn: (data: AppData) => void) {
  const p = queue
    .catch(() => {})
    .then(async () => {
      const d = await browserRead();
      fn(d);
      await browserWrite(d);
    });
  queue = p;
  return p;
}
export const browserRepository: AppRepository = {
  load: browserRead,
  save: (s) =>
    mutate((d) => {
      d.sessions = d.sessions.filter((x) => x.id !== s.id).concat(s);
    }),
  remove: (id) =>
    mutate((d) => {
      d.sessions = d.sessions.filter((s) => s.id !== id);
    }),
  preferences: (patch) =>
    mutate((d) => {
      Object.assign(d.preferences, patch);
    }),
  async restore(data) {
    await queue.catch(() => {});
    await browserWrite(data);
  },
};
