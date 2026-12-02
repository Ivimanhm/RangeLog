import { closeTopOverlay } from "@/services/navigation";
import { exit, onBackButtonPress } from "@tauri-apps/api/app";
import { isTauri } from "@tauri-apps/api/core";
import { useEffect, useLayoutEffect, useRef } from "preact/hooks";
export function useBackNavigation(
  back: () => void,
  atRoot: boolean,
  setError: (message: string) => void,
) {
  const backRef = useRef(back);
  const rootRef = useRef(false);
  useLayoutEffect(() => {
    backRef.current = back;
    rootRef.current = atRoot;
  }, [back, atRoot]);
  useEffect(() => {
    const fn = () => {
      if (!closeTopOverlay()) backRef.current();
    };
    window.addEventListener("popstate", fn);
    let disposed = false;
    let remove: (() => void) | undefined;
    if (isTauri() && /Android/i.test(navigator.userAgent)) {
      void onBackButtonPress(() => {
        if (closeTopOverlay()) return;
        if (rootRef.current) {
          void exit(0);
        } else {
          backRef.current();
        }
      })
        .then((listener) => {
          if (disposed) void listener.unregister();
          else remove = () => void listener.unregister();
        })
        .catch((e) => setError(String(e)));
    }
    return () => {
      disposed = true;
      remove?.();
      window.removeEventListener("popstate", fn);
    };
  }, [setError]);
}
