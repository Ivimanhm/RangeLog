import { dateLabel, es } from "@/i18n/es";
import type { Session } from "@/models";
import { total } from "@/utils/session";
import { ChartNoAxesColumnIncreasing } from "lucide-preact";
export function Chart({ sessions }: { sessions: Session[] }) {
  const items = sessions.slice(0, 10).reverse();
  if (!items.length) {
    return (
      <div
        class="chart-placeholder"
        role="img"
        aria-label={es.chart.graficoSinSesionesRegistradas}
      >
        <ChartNoAxesColumnIncreasing
          size={28}
          strokeWidth={1.2}
          aria-hidden="true"
        />
        <span>{es.chart.sinPuntuaciones}</span>
      </div>
    );
  }
  const scores = items.map(total);
  const max = Math.max(100, ...scores);
  const min = Math.max(0, Math.floor((Math.min(...scores, 50) - 10) / 10) * 10);
  const range = max - min || 1;
  const points = scores.map((n, i) => [
    38 + (items.length === 1 ? 150 : (i * 294) / (items.length - 1)),
    140 - ((n - min) / range) * 116,
  ]);
  const path = points.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  return (
    <div class="chart">
      <svg
        viewBox="0 0 360 176"
        role="img"
        aria-label={
          items.length
            ? es.chart.puntuaciones(scores)
            : es.chart.graficoSinSesionesRegistradas
        }
      >
        <defs>
          <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#e8b477" stop-opacity=".32" />
            <stop offset="100%" stop-color="#e8b477" stop-opacity=".01" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3, 4].map((i) => {
          const y = 24 + i * 29;
          return (
            <g key={i}>
              <line x1="35" x2="340" y1={y} y2={y} class="grid-line" />
              <text x="26" y={y + 4} text-anchor="end">
                {Math.round(max - (i * range) / 4)}
              </text>
            </g>
          );
        })}
        {points.map(([x], i) => (
          <line
            key={i}
            x1={x}
            x2={x}
            y1="24"
            y2="140"
            class="grid-line vertical"
          />
        ))}
        {points.length > 0 && (
          <>
            <path
              d={`${path} L${points.at(-1)![0]},140 L${points[0][0]},140 Z`}
              fill="url(#chart-fill)"
            />
            <path
              d={path}
              fill="none"
              stroke="#e8b477"
              stroke-width="2.5"
              stroke-linejoin="round"
            />
            {points.map(([cx, cy], i) => (
              <g key={i}>
                <circle
                  cx={cx}
                  cy={cy}
                  r="3"
                  fill="#121719"
                  stroke="#e8b477"
                  stroke-width="2"
                />
                <title>
                  {dateLabel(items[i].date)}: {scores[i]} {es.chart.puntos}
                </title>
                {(items.length < 7 ||
                  i % 2 === 0 ||
                  i === items.length - 1) && (
                  <text x={cx} y="162" text-anchor="middle">
                    {dateLabel(items[i].date, true)}
                  </text>
                )}
              </g>
            ))}
          </>
        )}
      </svg>
      <details>
        <summary>Ver datos del gráfico</summary>
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Puntuación</th>
            </tr>
          </thead>
          <tbody>
            {items.map((session) => (
              <tr key={session.id}>
                <td>{dateLabel(session.date)}</td>
                <td>{total(session)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
