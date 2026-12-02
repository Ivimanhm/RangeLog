import type { ComponentChildren } from "preact";
import { AppContext } from "./context";
import { useAppController } from "./useAppController";
export function AppProvider({ children }: { children: ComponentChildren }) {
  const app = useAppController();
  return <AppContext.Provider value={app}>{children}</AppContext.Provider>;
}
