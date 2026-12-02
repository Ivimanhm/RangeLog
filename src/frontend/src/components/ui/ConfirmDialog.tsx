import type { ComponentChildren } from "preact";
import { Modal } from "./Modal";
import { Button } from "./Button";

export function ConfirmDialog({
  title,
  children,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  busy = false,
  extra,
}: {
  title: string;
  children: ComponentChildren;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  busy?: boolean;
  extra?: ComponentChildren;
}) {
  const close = () => {
    if (!busy) onCancel();
  };
  return (
    <Modal title={title} onClose={close}>
      {children}
      <div class="actions">
        <Button type="button" disabled={busy} onClick={close}>
          {cancelLabel}
        </Button>
        <Button
          type="button"
          disabled={busy}
          variant="danger"
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
      {extra}
    </Modal>
  );
}
