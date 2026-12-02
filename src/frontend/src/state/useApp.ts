import { useContext } from "preact/hooks";
import { AppContext } from "./context";
export function useApp() {
  return useContext(AppContext)!;
}
