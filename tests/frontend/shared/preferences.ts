import type { Page } from "@playwright/test";
import type { Preferences } from "@/models";

export function savedPreferences(page: Page): Promise<Preferences> {
  return page.evaluate(
    () =>
      new Promise<Preferences>((resolve, reject) => {
        const request = indexedDB.open("rangelog-preview", 1);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const database = request.result;
          const state = database
            .transaction("state")
            .objectStore("state")
            .get("app");
          state.onsuccess = () => {
            resolve(state.result?.preferences ?? {});
            database.close();
          };
          state.onerror = () => {
            reject(state.error);
            database.close();
          };
        };
      }),
  );
}
