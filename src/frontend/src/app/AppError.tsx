import { Button, Modal } from "@/components/ui";
import { es } from "@/i18n/es";
import { useApp } from "@/state";
import { AlertCircle } from "lucide-preact";

export function AppError() {
  const { error, loading, setError } = useApp();
  if (!error || loading) return null;
  return (
    <Modal
      title={es.app.noSePudoCompletarLaAccion}
      onClose={() => setError("")}
    >
      <div class="error-banner" role="alert">
        <AlertCircle size={20} />
        <span>{error}</span>
      </div>
      <Button class="full" onClick={() => setError("")}>
        {es.app.entendido}
      </Button>
    </Modal>
  );
}
