import { Button, Modal } from "@/components/ui";
import { dateLabel, es } from "@/i18n/es";
import { total } from "@/utils/session";
import { useApp } from "@/state";
import { CalendarDays, Crosshair, Expand, Pencil, Trash2 } from "lucide-preact";
import { useState } from "preact/hooks";
import { PhotoViewer } from "@/components/feedback/PhotoViewer";
export function SessionDetail() {
  const { data, detail, back, start, remove, busy } = useApp();
  const [confirm, setConfirm] = useState<string | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const s = data.sessions.find((x) => x.id === detail);
  if (!s) return null;
  return (
    <>
      <Modal title={es.sessions.detalleDeSesion} onClose={back} wide>
        <div class="detail-heading">
          <div>
            <span class="eyebrow">
              {es.sessions.sesionRegistradaMayusculas}
            </span>
            <h3>{dateLabel(s.date)}</h3>
            <p>
              <CalendarDays size={14} />
              {s.targets.length} {es.sessions.dianasEnDetalle}
              <span>·</span>
              {s.distance} {es.sessions.m}
            </p>
          </div>
          <strong>
            {total(s)}
            <small>{es.common.pts}</small>
          </strong>
        </div>
        <div class="detail-targets">
          {s.targets.map((t, i) => (
            <article key={t.id} class="detail-target">
              {t.photo ? (
                <button
                  class="detail-photo"
                  aria-label={es.sessions.ampliarFotografiaDeDiana(i + 1)}
                  onClick={() => setImage(t.photo!.data)}
                >
                  <img src={t.photo.data} alt={es.common.numeroDiana(i + 1)} />
                  <Expand size={18} />
                </button>
              ) : (
                <div class="detail-no-photo">
                  <Crosshair size={36} strokeWidth={1} />
                </div>
              )}
              <div>
                <h4>
                  {es.common.numeroDiana(i + 1)}
                  <strong>
                    {t.score}
                    <small> {es.common.unidadPuntos}</small>
                  </strong>
                </h4>
                <p>
                  {t.shots.length
                    ? es.sessions.resumenDisparos(t.shots)
                    : es.sessions.puntuacionIntroducidaManualmente}
                </p>
              </div>
            </article>
          ))}
        </div>
        {s.notes && (
          <div class="detail-notes">
            <span class="eyebrow">{es.sessions.observaciones}</span>
            <p>{s.notes}</p>
          </div>
        )}
        <div class="actions">
          <Button onClick={() => setConfirm(s.id)}>
            <Trash2 size={17} />
            {es.common.eliminar}
          </Button>
          <Button variant="primary" onClick={() => start(s)}>
            <Pencil size={17} />
            {es.sessions.editarSesion}
          </Button>
        </div>
      </Modal>
      {confirm === s.id && (
        <Modal
          title={es.sessions.eliminarEstaSesion}
          onClose={() => setConfirm(null)}
        >
          <p>
            {es.sessions.seEliminaranLaSesionDel}
            {dateLabel(s.date)}
            {es.sessions.avisoEliminarSesion}
          </p>
          <div class="actions">
            <Button onClick={() => setConfirm(null)}>
              {es.common.cancelar}
            </Button>
            <Button
              variant="danger"
              disabled={busy}
              onClick={async () => {
                if (await remove(s.id)) setConfirm(null);
              }}
            >
              {es.sessions.eliminarSesion}
            </Button>
          </div>
        </Modal>
      )}
      {image && (
        <PhotoViewer
          src={image}
          alt={es.sessions.fotografiaDeLaDianaEnTamanoCompleto}
          onClose={() => setImage(null)}
        />
      )}
    </>
  );
}
