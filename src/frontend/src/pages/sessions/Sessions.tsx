import { DateFilters } from "@/components/sessions/DateFilters";
import { Button, Empty, SectionTitle } from "@/components/ui";
import { es, dateLabel } from "@/i18n/es";
import { useApp } from "@/state";
import { Plus, SlidersHorizontal } from "lucide-preact";
import { useState } from "preact/hooks";
export function Sessions() {
  const { data, start, open } = useApp();
  const [filters, setFilters] = useState(false);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [search, setSearch] = useState("");
  const sessions = data.sessions.filter(
    (s) =>
      (!from || s.date >= from) &&
      (!to || s.date <= to) &&
      s.notes
        .toLocaleLowerCase("es")
        .includes(search.toLocaleLowerCase("es").trim()),
  );
  return (
    <>
      <Button
        variant="primary"
        class="full new-session"
        onClick={() => start()}
      >
        <Plus size={23} />
        {es.common.registrarSesion}
      </Button>
      <SectionTitle
        action={
          <button
            class={`icon-button ${filters || from || to ? "selected" : ""}`}
            aria-label={es.sessions.filtrarSesiones}
            aria-expanded={filters}
            onClick={() => setFilters(!filters)}
          >
            <SlidersHorizontal size={21} />
          </button>
        }
      >
        {es.sessions.historialDeSesiones}
      </SectionTitle>
      <label class="field">
        <span>Buscar en observaciones</span>
        <input
          type="search"
          value={search}
          onInput={(event) => setSearch(event.currentTarget.value)}
        />
      </label>
      {(from || to || search) && (
        <div class="active-filters">
          <p>
            {from ? dateLabel(from) : "Desde el inicio"} —{" "}
            {to ? dateLabel(to) : "Hasta hoy"}
            {search && ` · ${search}`}
          </p>
          <button
            class="text-button"
            onClick={() => {
              setFrom("");
              setTo("");
              setSearch("");
            }}
          >
            Limpiar búsqueda y fechas
          </button>
        </div>
      )}
      {filters && (
        <DateFilters
          from={from}
          to={to}
          setFrom={setFrom}
          setTo={setTo}
          clearIcon
        />
      )}
      <div class="list-meta">
        {sessions.length}{" "}
        {sessions.length === 1
          ? es.sessions.sesionRegistradaSingular
          : es.sessions.sesionesRegistradasPlural}
        <span>{es.sessions.fecha}</span>
      </div>
      {sessions.length ? (
        <div class="session-list">
          {sessions.map((s) => (
            <SessionRow key={s.id} session={s} onClick={() => open(s.id)} />
          ))}
        </div>
      ) : (
        <Empty
          title={
            from || to
              ? es.sessions.noHaySesionesEnEstasFechas
              : es.sessions.sinSesiones
          }
          text={
            from || to
              ? es.sessions.pruebaConOtroIntervaloDeFechas
              : es.sessions.ayudaNuevaSesion
          }
        />
      )}
    </>
  );
}

import { SessionRow } from "@/components/sessions/SessionRow";
