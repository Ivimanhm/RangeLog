import { Modal } from "@/components/ui";
import { es } from "@/i18n/es";
import { Minus, Plus, RotateCcw } from "lucide-preact";
import { useRef, useState } from "preact/hooks";
import "@/styles/components/photo-viewer.css";

type Point = { x: number; y: number };
type View = Point & { scale: number };
const initial: View = { x: 0, y: 0, scale: 1 };
const clamp = (value: number, limit: number) =>
  Math.max(-limit, Math.min(limit, value));

export function PhotoViewer({
  src,
  alt,
  onClose,
}: {
  src: string;
  alt: string;
  onClose: () => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const current = useRef<View>(initial);
  const [view, setView] = useState(initial);
  function update(next: View) {
    const scale = Math.max(1, Math.min(6, next.scale));
    const bounds = stage.current?.getBoundingClientRect();
    const value = {
      scale,
      x: clamp(next.x, ((bounds?.width ?? 0) * (scale - 1)) / 2),
      y: clamp(next.y, ((bounds?.height ?? 0) * (scale - 1)) / 2),
    };
    current.current = value;
    setView(value);
  }
  function zoom(scale: number) {
    update({ ...current.current, scale });
  }
  return (
    <Modal title={es.common.fotografiaDeLaDiana} onClose={onClose} wide>
      <div class="photo-tools" role="group" aria-label={es.photo.zoomControls}>
        <button
          type="button"
          class="icon-button"
          aria-label={es.photo.zoomOut}
          disabled={view.scale <= 1}
          onClick={() => zoom(view.scale - 0.5)}
        >
          <Minus size={20} />
        </button>
        <output aria-live="polite">{Math.round(view.scale * 100)} %</output>
        <button
          type="button"
          class="icon-button"
          aria-label={es.photo.zoomIn}
          disabled={view.scale >= 6}
          onClick={() => zoom(view.scale + 0.5)}
        >
          <Plus size={20} />
        </button>
        <button
          type="button"
          class="icon-button"
          aria-label={es.photo.reset}
          onClick={() => update(initial)}
        >
          <RotateCcw size={19} />
        </button>
      </div>
      <div
        ref={stage}
        tabIndex={0}
        role="region"
        aria-label="Diana ampliable. Usa las flechas para desplazar la imagen."
        onKeyDown={(event) => {
          const movement: Record<string, [number, number]> = {
            ArrowLeft: [40, 0],
            ArrowRight: [-40, 0],
            ArrowUp: [0, 40],
            ArrowDown: [0, -40],
          };
          const delta = movement[event.key];
          if (!delta) return;
          event.preventDefault();
          update({
            ...current.current,
            x: current.current.x + delta[0],
            y: current.current.y + delta[1],
          });
        }}
        class={`photo-stage ${view.scale > 1 ? "zoomed" : ""}`}
        onPointerDown={(event) => {
          if (event.pointerType === "mouse" && event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          pointers.current.set(event.pointerId, {
            x: event.clientX,
            y: event.clientY,
          });
        }}
        onPointerMove={(event) => {
          const previous = pointers.current.get(event.pointerId);
          if (!previous) return;
          const next = { x: event.clientX, y: event.clientY };
          const other = [...pointers.current.entries()].find(
            ([id]) => id !== event.pointerId,
          )?.[1];
          if (other) {
            const before = Math.hypot(
              previous.x - other.x,
              previous.y - other.y,
            );
            const after = Math.hypot(next.x - other.x, next.y - other.y);
            const bounds = stage.current!.getBoundingClientRect();
            const center = {
              x: (previous.x + other.x) / 2 - bounds.left - bounds.width / 2,
              y: (previous.y + other.y) / 2 - bounds.top - bounds.height / 2,
            };
            const scale = Math.max(
              1,
              Math.min(
                6,
                current.current.scale * (before > 0 ? after / before : 1),
              ),
            );
            const ratio = scale / current.current.scale;
            update({
              scale,
              x:
                center.x +
                (current.current.x - center.x) * ratio +
                (next.x - previous.x) / 2,
              y:
                center.y +
                (current.current.y - center.y) * ratio +
                (next.y - previous.y) / 2,
            });
          } else {
            update({
              ...current.current,
              x: current.current.x + next.x - previous.x,
              y: current.current.y + next.y - previous.y,
            });
          }
          pointers.current.set(event.pointerId, next);
        }}
        onPointerUp={(event) => pointers.current.delete(event.pointerId)}
        onPointerCancel={(event) => pointers.current.delete(event.pointerId)}
        onLostPointerCapture={(event) =>
          pointers.current.delete(event.pointerId)
        }
        onDblClick={() =>
          update(view.scale > 1 ? initial : { ...initial, scale: 2 })
        }
        onWheel={(event) => {
          event.preventDefault();
          zoom(current.current.scale * Math.exp(-event.deltaY * 0.002));
        }}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          style={{
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
          }}
        />
      </div>
      <p class="photo-hint">{es.photo.hint}</p>
    </Modal>
  );
}
