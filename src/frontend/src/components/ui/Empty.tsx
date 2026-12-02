import { es } from "@/i18n/es";
import { Crosshair } from "lucide-preact";
export function Empty({
  title = es.common.aunNoHaySesiones,
  text = es.common.ayudaCrearSesion,
}: {
  title?: string;
  text?: string;
}) {
  return (
    <div class="empty">
      <div class="empty-orbit">
        <Crosshair size={33} strokeWidth={1} />
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}
