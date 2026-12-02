import { Chart } from "@/components/charts/Chart";
import { Button, Empty, SectionTitle } from "@/components/ui";
import { dateLabel, es, number } from "@/i18n/es";
import { total } from "@/utils/session";
import { useApp } from "@/state";
import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Crosshair,
  Plus,
  Trophy,
} from "lucide-preact";
export function Home() {
  const { data, start, open, navigate } = useApp();
  const sessions = data.sessions;
  const scores = sessions.map(total);
  const cards = [
    {
      icon: Trophy,
      label: es.home.mejorPuntuacion,
      value: scores.length ? Math.max(...scores) : "—",
      unit: es.common.pts,
    },
    {
      icon: Crosshair,
      label: es.home.puntuacionMedia,
      value: scores.length
        ? number(scores.reduce((a, b) => a + b, 0) / scores.length)
        : "—",
      unit: es.common.pts,
    },
    {
      icon: CalendarDays,
      label: es.home.sesionesRegistradas,
      value: sessions.length,
      unit: es.home.total,
    },
    {
      icon: Clock3,
      label: es.home.ultimaSesion,
      value: sessions.length ? dateLabel(sessions[0].date, true) : "—",
      unit: sessions.length
        ? sessions[0].date.slice(0, 4)
        : es.home.sinRegistros,
    },
  ];
  return (
    <>
      <SectionTitle meta={es.home.todasLasSesiones}>
        {es.home.resumenGlobal}
      </SectionTitle>
      <div class="stats-grid">
        {cards.map((c) => (
          <article class="stat-card" key={c.label}>
            <c.icon size={25} strokeWidth={1.4} />
            <div>
              <h3>{c.label}</h3>
              <div class="stat-value">
                {c.value}
                <small>{c.unit}</small>
              </div>
            </div>
          </article>
        ))}
      </div>
      <SectionTitle meta={es.home.ultimas10}>
        {es.home.evolucionDePuntuacion}
      </SectionTitle>
      <Chart sessions={sessions} />
      <SectionTitle
        action={
          <button class="text-button" onClick={() => navigate("sessions")}>
            {es.home.verTodas}
            <ArrowUpRight size={14} />
          </button>
        }
      >
        {es.home.ultimasSesiones}
      </SectionTitle>
      {sessions.length ? (
        <div class="session-list">
          {sessions.slice(0, 3).map((s) => (
            <SessionRow key={s.id} session={s} onClick={() => open(s.id)} />
          ))}
        </div>
      ) : (
        <Empty title={es.emptyTitle} text={es.emptyText} />
      )}
      <Button variant="primary" class="full" onClick={() => start()}>
        <Plus size={22} />
        {es.common.registrarSesion}
      </Button>
    </>
  );
}

import { SessionRow } from "@/components/sessions/SessionRow";
