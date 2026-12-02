import type { AppData, Preferences, Session } from "@/models";
export interface AppRepository {
  load(): Promise<AppData>;
  save(session: Session): Promise<void>;
  remove(id: string): Promise<void>;
  preferences(patch: Preferences): Promise<void>;
  restore(data: AppData): Promise<void>;
}
