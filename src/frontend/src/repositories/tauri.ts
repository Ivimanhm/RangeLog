import { invoke } from "@tauri-apps/api/core";
import type { AppRepository } from "./contract";
export const tauriRepository: AppRepository = {
  load: () => invoke("load_state"),
  save: (session) => invoke("save_session", { session }),
  remove: (id) => invoke("delete_session", { id }),
  preferences: (patch) => invoke("set_preferences", { patch }),
  restore: (data) => invoke("restore_backup", { data }),
};
