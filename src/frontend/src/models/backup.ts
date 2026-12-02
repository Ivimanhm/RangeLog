import type { AppData } from "./app";
export interface Backup {
  format: "rangelog";
  version: 1;
  createdAt: string;
  data: AppData;
}
