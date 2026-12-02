import { dateLabel, es } from "@/i18n/es";
import { Button, Modal } from "@/components/ui";
import { localDate } from "@/utils/date";
import { isRenewalDate } from "@/validation/preferences";
import { ChevronLeft, ChevronRight } from "lucide-preact";
import { useState } from "preact/hooks";

export function RenewalCalendar({
  date,
  onChange,
}: {
  date?: string | null;
  onChange: (date: string | null) => void;
}) {
  const [month, setMonth] = useState(
    () => date?.slice(0, 7) ?? localDate().slice(0, 7),
  );
  const [clear, setClear] = useState(false);
  const firstDay = new Date(`${month}-01T12:00:00`);
  const lastDay = new Date(firstDay);
  lastDay.setMonth(lastDay.getMonth() + 1, 0);
  const days = lastDay.getDate();
  const offset = (firstDay.getDay() + 6) % 7;
  function moveMonth(delta: number) {
    const next = new Date(firstDay);
    next.setMonth(next.getMonth() + delta);
    setMonth(
      `${String(next.getFullYear()).padStart(4, "0")}-${String(next.getMonth() + 1).padStart(2, "0")}`,
    );
  }
  return (
    <div class="calendar panel">
      <div class="renewal-date">
        <span>{es.data.fechaLimite}</span>
        {date ? (
          <time dateTime={date}>{dateLabel(date)}</time>
        ) : (
          <strong>{es.data.sinFechaRenovacion}</strong>
        )}
      </div>
      <div class="calendar-heading">
        <button
          class="icon-button"
          aria-label={es.data.mesAnterior}
          disabled={month === "0001-01"}
          onClick={() => moveMonth(-1)}
        >
          <ChevronLeft size={20} />
        </button>
        <input
          aria-label={es.data.mesRenovacion}
          type="month"
          value={month}
          onInput={(event) => {
            const value = event.currentTarget.value;
            if (isRenewalDate(`${value}-01`)) setMonth(value);
          }}
        />
        <button
          class="icon-button"
          aria-label={es.data.mesSiguiente}
          disabled={month === "9999-12"}
          onClick={() => moveMonth(1)}
        >
          <ChevronRight size={20} />
        </button>
      </div>
      <div class="calendar-grid">
        {es.data.diasSemana.map((day) => (
          <span class="weekday" key={day}>
            {day}
          </span>
        ))}
        {Array.from({ length: offset }, (_, index) => (
          <span key={`empty-${index}`} />
        ))}
        {Array.from({ length: days }, (_, index) => {
          const value = `${month}-${String(index + 1).padStart(2, "0")}`;
          return (
            <button
              key={value}
              class={value === date ? "selected-date" : ""}
              aria-label={dateLabel(value)}
              aria-pressed={value === date}
              aria-current={value === localDate() ? "date" : undefined}
              onClick={() => onChange(value)}
            >
              {index + 1}
            </button>
          );
        })}
      </div>
      {date && (
        <Button class="full" variant="ghost" onClick={() => setClear(true)}>
          {es.data.quitarFecha}
        </Button>
      )}
      {clear && (
        <Modal
          title={es.data.confirmarQuitarFecha}
          onClose={() => setClear(false)}
        >
          <p>{es.data.seEliminaraFecha}</p>
          <div class="actions">
            <Button onClick={() => setClear(false)}>
              {es.common.cancelar}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                onChange(null);
                setClear(false);
              }}
            >
              {es.data.quitarFecha}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
