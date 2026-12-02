import { es } from "@/i18n/es";
import type { AppData, Page, Session } from "@/models";
import { newSession, newTarget, ordered } from "@/utils/session";
import { storage } from "@/services/storage";
import { useEffect, useRef, useState } from "preact/hooks";
import { useBackNavigation } from "@/hooks/useBackNavigation";
import { usePreferences } from "@/hooks/usePreferences";
import { useToast } from "@/hooks/useToast";

export function useAppController() {
  const [data, setData] = useState<AppData>({ sessions: [], preferences: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);
  const [page, setPage] = useState<Page>("home");
  const [editor, setEditor] = useState(false);
  const [detail, setDetail] = useState<string | null>(null);
  const { toast, toastId, setToast } = useToast();
  const [busy, setBusy] = useState(false);
  const { prefs, updateDraft, waitForPreferences } = usePreferences(
    data,
    setData,
    setError,
  );
  const preferences = data.preferences;
  const calcTarget = preferences.calculatorTarget ?? null;
  const draft = preferences.draft as Session | null | undefined;
  const shots = Array.isArray(preferences.shots) ? preferences.shots : [];
  const initialDraft = useRef<Session | null>(null);
  const [leaveKind, setLeaveKind] = useState<"session" | "calculation" | null>(
    null,
  );
  const leaveAction = useRef<(() => void) | null>(null);
  const sessionChanged =
    !!draft &&
    (!initialDraft.current ||
      draft.date !== initialDraft.current.date ||
      draft.distance !== initialDraft.current.distance ||
      draft.notes !== initialDraft.current.notes ||
      draft.targets.length !== initialDraft.current.targets.length ||
      draft.targets.some((target, index) => {
        const previous = initialDraft.current!.targets[index];
        return (
          target.id !== previous.id ||
          target.score !== previous.score ||
          target.photo !== previous.photo ||
          target.shots.length !== previous.shots.length ||
          target.shots.some(
            (shot, shotIndex) => shot !== previous.shots[shotIndex],
          )
        );
      }));
  const calculationChanged =
    page === "calculator" &&
    !editor &&
    JSON.stringify(shots) !==
      JSON.stringify(
        calcTarget
          ? (draft?.targets.find((target) => target.id === calcTarget)?.shots ??
              [])
          : [],
      );
  function requestLeave(action: () => void, returningToEditor = false) {
    if (busy) return;
    const kind =
      !returningToEditor && sessionChanged
        ? "session"
        : calculationChanged
          ? "calculation"
          : null;
    if (kind) {
      leaveAction.current = action;
      setLeaveKind(kind);
    } else action();
  }
  function cancelLeave() {
    leaveAction.current = null;
    setLeaveKind(null);
  }
  function confirmLeave() {
    const action = leaveAction.current;
    cancelLeave();
    action?.();
  }
  function clearWork() {
    prefs({ draft: null, shots: [], calculatorTarget: null });
    initialDraft.current = null;
  }
  const wasCalculating = useRef(false);
  useEffect(() => {
    const calculating = page === "calculator" && !editor;
    if (wasCalculating.current && !calculating) {
      prefs({ shots: [], calculatorTarget: null });
    }
    wasCalculating.current = calculating;
  }, [page, editor, prefs]);
  async function reload() {
    setLoading(true);
    setLoadFailed(false);
    setError("");
    try {
      const d = await storage.load();
      if (
        d.preferences.draft ||
        d.preferences.shots?.length ||
        d.preferences.calculatorTarget
      ) {
        await storage.preferences({
          draft: null,
          shots: [],
          calculatorTarget: null,
        });
      }
      setData({
        ...d,
        sessions: ordered(d.sessions),
        preferences: {
          ...d.preferences,
          draft: null,
          shots: [],
          calculatorTarget: null,
        },
      });
    } catch (e) {
      setLoadFailed(true);
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void reload();
  }, []);
  function setCalcTarget(id: string | null) {
    prefs({ calculatorTarget: id });
  }
  function navigate(next: Page) {
    if (!editor && page === next) return;
    requestLeave(() => {
      clearWork();
      setEditor(false);
      setDetail(null);
      setPage(next);
      history.pushState({}, "");
      window.scrollTo(0, 0);
    });
  }
  function start(s?: Session) {
    const next = s ? structuredClone(s) : newSession();
    initialDraft.current = next;
    prefs({ draft: next });
    setDetail(null);
    setCalcTarget(null);
    setEditor(true);
    history.pushState({}, "");
    window.scrollTo(0, 0);
  }
  function open(id: string) {
    setDetail(id);
    history.pushState({}, "");
  }
  function calculate(id: string) {
    setCalcTarget(id);
    prefs({ shots: draft?.targets.find((t) => t.id === id)?.shots ?? [] });
    setEditor(false);
    setPage("calculator");
    history.pushState({}, "");
    window.scrollTo(0, 0);
  }
  function goBack() {
    if (detail) {
      setDetail(null);
      return;
    }
    if (page === "calculator" && calcTarget) {
      setEditor(true);
      setPage("sessions");
      prefs({ calculatorTarget: null, shots: [] });
      return;
    }
    if (editor) {
      clearWork();
      setEditor(false);
      return;
    }
    clearWork();
    setPage("home");
  }
  function back() {
    if (detail) {
      goBack();
      return;
    }
    requestLeave(goBack, page === "calculator" && !!calcTarget);
  }
  function discardAndLeave() {
    clearWork();
    setEditor(false);
  }
  useBackNavigation(back, page === "home" && !editor && !detail, setError);
  async function save(s: Session, afterSave?: () => void) {
    setBusy(true);
    try {
      await storage.save(s);
      prefs({ draft: null });
      setData((d) => ({
        ...d,
        sessions: ordered(d.sessions.filter((x) => x.id !== s.id).concat(s)),
      }));
      if (afterSave) afterSave();
      else {
        setEditor(false);
        setDetail(s.id);
        setPage("sessions");
      }
      setToast(
        data.sessions.some((current) => current.id === s.id)
          ? es.notifications.cambiosGuardados
          : es.notifications.sesionGuardada,
      );
      return true;
    } catch (e) {
      setError(String(e));
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function remove(id: string) {
    setBusy(true);
    try {
      await storage.remove(id);
      setData((d) => ({
        ...d,
        sessions: d.sessions.filter((s) => s.id !== id),
      }));
      setDetail(null);
      setToast(es.notifications.sesionEliminada);
      return true;
    } catch (e) {
      setError(String(e));
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function saveAndLeave() {
    const form = document.querySelector<HTMLFormElement>("form.editor");
    if (
      !draft ||
      busy ||
      form?.querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled
    )
      return;
    if (form && !form.reportValidity()) {
      cancelLeave();
      return;
    }
    const action = leaveAction.current;
    await save(draft, () => {
      cancelLeave();
      action?.();
      setDetail(null);
    });
  }
  function saveCalculation() {
    const score = shots.reduce((a, b) => a + b, 0);
    if (calcTarget && draft?.targets.some((t) => t.id === calcTarget)) {
      prefs({
        draft: {
          ...draft,
          targets: draft.targets.map((t) =>
            t.id === calcTarget ? { ...t, score, shots: [...shots] } : t,
          ),
        },
      });
      setEditor(true);
      setPage("sessions");
      setCalcTarget(null);
    } else {
      const t = { ...newTarget(), score, shots: [...shots] };
      const s = { ...newSession(), targets: [t] };
      initialDraft.current = null;
      prefs({ draft: s, calculatorTarget: null });
      setEditor(true);
      setPage("sessions");
    }
  }
  async function restore(next: AppData) {
    setBusy(true);
    try {
      await waitForPreferences();
      await storage.restore(next);
      setData({ ...next, sessions: ordered(next.sessions) });
      setEditor(false);
      setDetail(null);
      setToast(es.notifications.copiaRestauradaCorrectamente);
      return true;
    } catch (e) {
      setError(String(e));
      return false;
    } finally {
      setBusy(false);
    }
  }
  return {
    data,
    loading,
    loadFailed,
    error,
    setError,
    page,
    navigate,
    editor,
    setEditor,
    detail,
    open,
    back,
    draft,
    prefs,
    updateDraft,
    shots,
    setShots: (shots: number[]) => prefs({ shots }),
    start,
    calculate,
    saveCalculation,
    calcTarget,
    save,
    remove,
    restore,
    reload,
    toast,
    toastId,
    setToast,
    busy,
    leaveKind,
    cancelLeave,
    confirmLeave,
    saveAndLeave,
    discardAndLeave,
  };
}
