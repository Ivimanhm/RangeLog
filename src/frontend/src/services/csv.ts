import { es } from "@/i18n/es";
import type { Session } from "@/models";
export function toCsv(sessions: Session[]): string {
  const cell = (s: unknown) =>
    `"${String(s)
      .replace(/^[=+@\-\t\r]/, "'$&")
      .replaceAll('"', '""')}"`;
  return (
    "\uFEFF" +
    [
      [
        es.csv.columnaFecha,
        es.csv.distanciaM,
        es.csv.columnaDiana,
        es.common.puntuacion,
        es.common.disparos,
        es.csv.columnaObservaciones,
      ],
      ...sessions.flatMap((s) =>
        s.targets.map((t, i) => [
          s.date,
          s.distance,
          i + 1,
          t.score,
          t.shots.join(" · "),
          s.notes,
        ]),
      ),
    ]
      .map((row) => row.map(cell).join(";"))
      .join("\r\n")
  );
}
