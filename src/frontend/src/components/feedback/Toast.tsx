import { es } from "@/i18n/es";
import { Check, X } from "lucide-preact";
import { createPortal } from "preact/compat";
import { useEffect, useLayoutEffect, useRef } from "preact/hooks";
export function Toast({
  message,
  onClose,
}: {
  message: string;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const container = useRef(document.createElement("div"));
  useLayoutEffect(() => {
    const updateHost = () => {
      const dialogs =
        document.querySelectorAll<HTMLDialogElement>("dialog[open]");
      const host = dialogs.item(dialogs.length - 1) ?? document.body;
      if (container.current.parentElement !== host) {
        host.appendChild(container.current);
        ref.current?.showPopover?.();
      }
    };
    updateHost();
    const observer = new MutationObserver(updateHost);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["open"],
    });
    return () => {
      observer.disconnect();
      container.current.remove();
    };
  }, []);
  useEffect(() => {
    ref.current?.showPopover?.();
  }, [message]);
  return createPortal(
    <div ref={ref} class="toast" role="status" popover="manual">
      <Check size={18} aria-hidden="true" />
      <span>{message}</span>
      <button
        type="button"
        class="icon-button"
        aria-label={es.notifications.cerrarAviso}
        onClick={onClose}
      >
        <X size={18} aria-hidden="true" />
      </button>
    </div>,
    container.current,
  );
}
