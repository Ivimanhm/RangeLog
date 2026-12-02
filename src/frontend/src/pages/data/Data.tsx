import { DateFilters } from "@/components/sessions/DateFilters";
import { Modal, SectionTitle } from "@/components/ui";
import { es } from "@/i18n/es";
import { useApp } from "@/state";
import {
  ChartNoAxesColumnIncreasing,
  ChevronRight,
  Crosshair,
  Database,
  ShieldCheck,
} from "lucide-preact";
import { useState } from "preact/hooks";
import { PhotoViewer } from "@/components/feedback/PhotoViewer";
import { RenewalCalendar } from "./components/RenewalCalendar";
import { BackupTools } from "./components/BackupTools";
import { PhotoGallery } from "./components/PhotoGallery";
import { RestoreConfirmation } from "./components/RestoreConfirmation";
import { Statistics } from "./components/Statistics";
import { useBackupActions } from "@/hooks/data/useBackupActions";
type View = "statistics" | "gallery" | "backup" | null;
export function Data() {
  const { data, restore, busy, open, prefs } = useApp();
  const [view, setView] = useState<View>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [photo, setPhoto] = useState<string | null>(null);
  const sessions = data.sessions.filter(
    (s) => (!from || s.date >= from) && (!to || s.date <= to),
  );

  const { pending, setPending, download, importBackup } =
    useBackupActions(sessions);
  return (
    <>
      <div class="data-summary">
        <div>
          <strong>{data.sessions.length}</strong>
          <span>{es.data.totalSesiones}</span>
        </div>
        <div>
          <strong>
            {data.sessions.reduce((n, s) => n + s.targets.length, 0)}
          </strong>
          <span>{es.data.totalDianas}</span>
        </div>
        <div>
          <ShieldCheck size={24} />
          <span>{es.data.datosLocales}</span>
        </div>
      </div>
      <SectionTitle meta={es.data.archivoLocal}>
        {es.data.exploraTusDatos}
      </SectionTitle>
      <div class="data-menu">
        {[
          {
            id: "statistics" as const,
            icon: ChartNoAxesColumnIncreasing,
            title: es.data.estadisticas,
            sub: es.data.puntuacionesYMedias,
          },
          {
            id: "gallery" as const,
            icon: Crosshair,
            title: es.data.galeriaDeDianas,
            sub: es.data.fotografiasSesionesYResultados,
          },
          {
            id: "backup" as const,
            icon: Database,
            title: es.data.exportarImportar,
            sub: es.data.copiasDeSeguridadDeTusDatos,
          },
        ].map((item) => (
          <button
            key={item.id}
            class="data-menu-row"
            onClick={() => setView(item.id)}
          >
            <item.icon size={29} strokeWidth={1.2} />
            <span>
              <strong>{item.title}</strong>
              <small>{item.sub}</small>
            </span>
            <ChevronRight size={20} />
          </button>
        ))}
      </div>
      <SectionTitle>{es.data.renovacionCarnet}</SectionTitle>
      <RenewalCalendar
        date={data.preferences.licenseRenewalDate}
        onChange={(date) => prefs({ licenseRenewalDate: date })}
      />
      {view && (
        <Modal
          title={
            {
              statistics: es.data.estadisticas,
              gallery: es.data.galeriaDeDianas,
              backup: es.data.exportarImportar,
            }[view]
          }
          onClose={() => setView(null)}
          wide
        >
          {view !== "backup" && (
            <DateFilters from={from} to={to} setFrom={setFrom} setTo={setTo} />
          )}
          {view === "statistics" && (
            <Statistics
              sessions={sessions}
              onDownload={() => void download(false)}
            />
          )}
          {view === "gallery" && (
            <PhotoGallery
              sessions={sessions}
              onPhoto={setPhoto}
              onOpen={(id) => {
                setView(null);
                open(id);
              }}
            />
          )}
          {view === "backup" && (
            <BackupTools
              count={data.sessions.length}
              onDownload={(backup) => void download(backup, data.sessions)}
              onImport={(file) => void importBackup(file)}
            />
          )}
        </Modal>
      )}
      {pending && (
        <RestoreConfirmation
          pending={pending}
          currentCount={data.sessions.length}
          busy={busy}
          onClose={() => setPending(null)}
          onRestore={async () => {
            if (await restore(pending)) setPending(null);
          }}
        />
      )}
      {photo && (
        <PhotoViewer
          src={photo}
          alt={es.data.dianaAmpliada}
          onClose={() => setPhoto(null)}
        />
      )}
    </>
  );
}
