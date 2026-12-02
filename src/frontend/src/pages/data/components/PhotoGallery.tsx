import { Empty } from "@/components/ui";
import { dateLabel, es } from "@/i18n/es";
import type { Session } from "@/models";
import { ChevronRight } from "lucide-preact";
export function PhotoGallery({
  sessions,
  onPhoto,
  onOpen,
}: {
  sessions: Session[];
  onPhoto: (data: string) => void;
  onOpen: (id: string) => void;
}) {
  const photos = sessions.flatMap((s) =>
    s.targets.filter((t) => t.photo).map((t) => ({ session: s, target: t })),
  );

  return photos.length ? (
    <div class="gallery">
      {photos.map(({ session: s, target: t }) => (
        <article key={t.id}>
          <button class="gallery-photo" onClick={() => onPhoto(t.photo!.data)}>
            <img
              src={t.photo!.data}
              alt={es.data.dianaDel(dateLabel(s.date))}
              loading="lazy"
            />
          </button>
          <button
            class="gallery-caption"
            onClick={() => {
              onOpen(s.id);
            }}
          >
            <span>{dateLabel(s.date, true)}</span>
            <strong>
              {t.score} {es.data.puntosGaleria}
              <ChevronRight size={13} />
            </strong>
          </button>
        </article>
      ))}
    </div>
  ) : (
    <Empty title={es.data.sinFotografiasTodavia} text={es.data.galeriaVacia} />
  );
}
