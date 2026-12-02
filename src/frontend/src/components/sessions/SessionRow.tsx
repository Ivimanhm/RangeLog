import { dateLabel, es } from "@/i18n/es";
import { type Session } from "@/models";
import { total } from "@/utils/session";
import { ChevronRight, Crosshair } from "lucide-preact";
export function SessionRow({
  session,
  onClick,
}: {
  session: Session;
  onClick: () => void;
}) {
  const photo = session.targets.find((t) => t.photo)?.photo;
  return (
    <button class="session-row" onClick={onClick}>
      {photo ? (
        <img
          src={photo.data}
          class="session-thumb"
          alt={es.sessions.dianaDeLaSesion}
        />
      ) : (
        <Crosshair class="session-icon" size={27} strokeWidth={1.2} />
      )}
      <span class="session-info">
        <strong>{dateLabel(session.date)}</strong>
        <small>
          {session.targets.length}{" "}
          {session.targets.length === 1 ? es.sessions.diana : es.common.dianas}
          <i>·</i>
          {session.distance} {es.sessions.m}
        </small>
      </span>
      <span class="session-score">{total(session)}</span>
      <ChevronRight size={18} />
    </button>
  );
}
