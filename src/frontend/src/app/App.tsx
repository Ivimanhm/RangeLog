import { Toast } from "@/components/feedback/Toast";
import { Hero, Navigation } from "@/layouts";
import { SessionDetail } from "@/components/sessions/SessionDetail";
import { useApp } from "@/state";
import { AppContent } from "./AppContent";
import { AppError } from "./AppError";
import { Button } from "@/components/ui";
import { es } from "@/i18n/es";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
export function App() {
  const {
    page,
    toast,
    toastId,
    setToast,
    leaveKind,
    cancelLeave,
    confirmLeave,
    saveAndLeave,
    editor,
    busy,
  } = useApp();
  return (
    <div class={`app-shell page-${page}`}>
      <Hero />
      <main id="main">
        <AppContent />
      </main>
      <Navigation />
      <SessionDetail />
      <AppError />
      {leaveKind && (
        <ConfirmDialog
          title={es.unsaved.title}
          onCancel={cancelLeave}
          onConfirm={confirmLeave}
          cancelLabel={es.unsaved.keepEditing}
          confirmLabel={es.unsaved.discard}
          busy={busy}
          extra={
            editor && (
              <Button
                class="full"
                variant="primary"
                disabled={busy}
                onClick={() => void saveAndLeave()}
              >
                {busy ? "Guardando…" : "Guardar y salir"}
              </Button>
            )
          }
        >
          <p>
            {leaveKind === "session"
              ? es.unsaved.session
              : es.unsaved.calculation}
          </p>
        </ConfirmDialog>
      )}
      {toast && (
        <Toast key={toastId} message={toast} onClose={() => setToast("")} />
      )}
    </div>
  );
}
