import { Field } from "@/components/ui";
import { es } from "@/i18n/es";
import { X } from "lucide-preact";
import { localDate } from "@/utils/date";
export function DateFilters({
  from,
  to,
  setFrom,
  setTo,
  clearIcon = false,
}: {
  from: string;
  to: string;
  setFrom: (date: string) => void;
  setTo: (date: string) => void;
  clearIcon?: boolean;
}) {
  return (
    <div class="filter-panel">
      <button
        type="button"
        class="text-button"
        onClick={() => {
          const today = localDate();
          setFrom(`${today.slice(0, 7)}-01`);
          setTo(today);
        }}
      >
        Este mes
      </button>
      <div class="field-row">
        <Field label={es.sessions.desde}>
          <input
            type="date"
            value={from}
            max={to || undefined}
            onInput={(e) => setFrom(e.currentTarget.value)}
          />
        </Field>
        <Field label={es.sessions.hasta}>
          <input
            type="date"
            value={to}
            min={from || undefined}
            onInput={(e) => setTo(e.currentTarget.value)}
          />
        </Field>
      </div>
      {(from || to) && (
        <button
          class="text-button"
          onClick={() => {
            setFrom("");
            setTo("");
          }}
        >
          {clearIcon && <X size={14} />}
          {es.sessions.quitarFiltros}
        </button>
      )}
    </div>
  );
}
