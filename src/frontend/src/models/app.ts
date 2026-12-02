import type { Session } from "./session";
export type Page = "home" | "sessions" | "calculator" | "data";
export interface Preferences {
  shots?: number[];
  draft?: Session | null;
  calculatorTarget?: string | null;
  licenseRenewalDate?: string | null;
  [key: string]: unknown;
}
export interface AppData {
  sessions: Session[];
  preferences: Preferences;
}
