import { createContext } from "preact";
import type { useAppController } from "./useAppController";
export type AppController = ReturnType<typeof useAppController>;
export const AppContext = createContext<AppController | null>(null);
