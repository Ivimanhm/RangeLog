import { isTauri } from "@tauri-apps/api/core";
import { browserRepository } from "./browser";
import { tauriRepository } from "./tauri";
export const repository = () =>
  isTauri() ? tauriRepository : browserRepository;
export type { AppRepository } from "./contract";
