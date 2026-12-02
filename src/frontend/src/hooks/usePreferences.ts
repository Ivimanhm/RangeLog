import { es } from "@/i18n/es";
import type { AppData, Preferences, Session } from "@/models";
import { storage } from "@/services/storage";
import type { Dispatch, StateUpdater } from "preact/hooks";
import { useCallback, useLayoutEffect, useRef } from "preact/hooks";
const emptyQueue: Promise<unknown> = Promise.resolve();
export function usePreferences(
  data: AppData,
  setData: Dispatch<StateUpdater<AppData>>,
  setError: (message: string) => void,
) {
  const prefQueue = useRef(emptyQueue);
  const dataRef = useRef(data);
  const revisions = useRef<Record<string, number>>({});
  useLayoutEffect(() => {
    dataRef.current = data;
  }, [data]);
  const prefs = useCallback(
    (patch: Preferences) => {
      const previous = dataRef.current.preferences;
      dataRef.current = {
        ...dataRef.current,
        preferences: { ...dataRef.current.preferences, ...patch },
      };
      setData((d) => ({ ...d, preferences: { ...d.preferences, ...patch } }));
      const {
        draft: _draft,
        shots: _shots,
        calculatorTarget: _target,
        ...saved
      } = patch;
      if (!Object.keys(saved).length) return;
      const versions = Object.fromEntries(
        Object.keys(saved).map((key) => {
          const version = (revisions.current[key] ?? 0) + 1;
          revisions.current[key] = version;
          return [key, version];
        }),
      );
      prefQueue.current = prefQueue.current
        .catch(() => {})
        .then(() => storage.preferences(saved))
        .catch((e) => {
          const rollback = Object.fromEntries(
            Object.keys(saved)
              .filter((key) => revisions.current[key] === versions[key])
              .map((key) => [key, previous[key]]),
          );
          dataRef.current = {
            ...dataRef.current,
            preferences: { ...dataRef.current.preferences, ...rollback },
          };
          setData((current) => ({
            ...current,
            preferences: { ...current.preferences, ...rollback },
          }));
          setError(es.notifications.errorPreferencias(String(e)));
          throw e;
        });
      void prefQueue.current.catch(() => {});
    },
    [setData, setError],
  );
  function updateDraft(change: (draft: Session) => Session) {
    const current = dataRef.current.preferences.draft;
    if (current) prefs({ draft: change(current) });
  }

  return { prefs, updateDraft, waitForPreferences: () => prefQueue.current };
}
