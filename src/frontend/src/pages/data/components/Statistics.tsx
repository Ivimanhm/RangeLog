import { Chart } from "@/components/charts/Chart";
import { Button, Empty, SectionTitle } from "@/components/ui";
import { es, monthLabel, number } from "@/i18n/es";
import { type Session } from "@/models";
import { total } from "@/utils/session";
import { Download } from "lucide-preact";
export function Statistics({
  sessions,
  onDownload,
}: {
  sessions: Session[];
  onDownload: () => void;
}) {
  const targets = sessions.flatMap((s) => s.targets);
  const months = new Map<string, number>();
  sessions.forEach((s) =>
    months.set(s.date.slice(0, 7), (months.get(s.date.slice(0, 7)) ?? 0) + 1),
  );

  const maxMonth = Math.max(1, ...months.values());
  return (
    <>
      <div class="compact-stats">
        <div>
          <strong>{sessions.length}</strong>
          <span>{es.data.sesiones}</span>
        </div>
        <div>
          <strong>{targets.length}</strong>
          <span>{es.common.dianas}</span>
        </div>
        <div>
          <strong>
            {sessions.length
              ? number(
                  sessions.reduce((a, s) => a + total(s), 0) / sessions.length,
                )
              : "—"}
          </strong>
          <span>{es.data.mediaPorSesion}</span>
        </div>
      </div>
      <Chart sessions={sessions} />
      <SectionTitle>{es.data.sesionesPorMes}</SectionTitle>
      {months.size ? (
        <div class="month-list">
          {[...months]
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([m, n]) => (
              <div key={m}>
                <span>{monthLabel(m)}</span>
                <div class="month-bar">
                  <i
                    style={{
                      width: `${(n / maxMonth) * 100}%`,
                    }}
                  />
                </div>
                <strong>{n}</strong>
              </div>
            ))}
        </div>
      ) : (
        <Empty
          title={es.data.sinSesionesIntervalo}
          text={es.data.lasEstadisticasApareceranAlGuardarTusSesiones}
        />
      )}
      <Button class="full" onClick={onDownload}>
        <Download size={18} />
        {es.data.exportarSeleccionEnCsv}
      </Button>
    </>
  );
}
