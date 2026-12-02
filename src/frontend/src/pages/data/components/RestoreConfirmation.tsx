import { Button, Modal } from "@/components/ui";
import { dateLabel, es } from "@/i18n/es";
import type { AppData } from "@/models";
export function RestoreConfirmation({
  pending,
  currentCount,
  busy,
  onClose,
  onRestore,
}: {
  pending: AppData;
  currentCount: number;
  busy: boolean;
  onClose: () => void;
  onRestore: () => Promise<void>;
}) {
  return (
    <Modal title={es.data.restaurarEstaCopia} onClose={onClose}>
      <p>
        Sesiones actuales: <strong>{currentCount}</strong>. Sesiones en la
        copia: <strong>{pending.sessions.length}</strong>.
      </p>
      <p>
        {es.data.laCopiaContiene}{" "}
        <strong>
          {pending.sessions.length} {es.data.cantidadSesiones}
        </strong>{" "}
        {es.data.y}{" "}
        <strong>
          {pending.sessions.reduce((n, s) => n + s.targets.length, 0)}{" "}
          {es.common.dianas}
        </strong>
        {es.data.avisoSustitucion}
      </p>
      {pending.preferences.licenseRenewalDate && (
        <p>
          {es.data.fechaLimite}:{" "}
          <strong>{dateLabel(pending.preferences.licenseRenewalDate)}</strong>
        </p>
      )}
      <div class="actions">
        <Button disabled={busy} onClick={onClose}>
          {es.common.cancelar}
        </Button>
        <Button variant="danger" disabled={busy} onClick={onRestore}>
          {busy ? es.data.restaurando : es.data.sustituirDatos}
        </Button>
      </div>
    </Modal>
  );
}
