import { es } from "@/i18n/es";
import type { Page } from "@/models";
import { useApp } from "@/state";
import {
  Calculator,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  Home,
} from "lucide-preact";
const items = [
  ["home", Home],
  ["sessions", CalendarDays],
  ["calculator", Calculator],
  ["data", ChartNoAxesColumnIncreasing],
] as const;
export function Navigation() {
  const { page, navigate } = useApp();
  return (
    <nav class="bottom-nav" aria-label={es.layout.navegacionPrincipal}>
      {items.map(([id, Icon]) => (
        <button
          key={id}
          onClick={() => navigate(id as Page)}
          class={page === id ? "active" : ""}
          aria-current={page === id ? "page" : undefined}
        >
          <Icon size={23} strokeWidth={1.5} />
          <span>{es.pages[id]}</span>
        </button>
      ))}
    </nav>
  );
}
