import { es } from "@/i18n/es";
import type { AppData, Backup, Session } from "@/models";
import { localDate } from "@/utils/date";
import { backupPreferences, parseBackup } from "@/services/backup";
import { toCsv } from "@/services/csv";
import { exportFile } from "@/services/files";
import { useApp } from "@/state";
import { useState } from "preact/hooks";
export function useBackupActions(sessions: Session[]) {
  const { data, setError, setToast } = useApp();
  const [pending, setPending] = useState<AppData | null>(null);
  async function download(backup: boolean, selection = sessions) {
    try {
      const name = `rangelog-${localDate()}`;
      const payload: Backup = {
        format: "rangelog",
        version: 1,
        createdAt: new Date().toISOString(),
        data: {
          sessions: data.sessions,
          preferences: backupPreferences(data.preferences),
        },
      };
      const ok = await exportFile(
        `${name}.${backup ? "json" : "csv"}`,
        backup ? JSON.stringify(payload) : toCsv(selection),
        backup ? "application/json" : "text/csv",
      );
      if (ok)
        setToast(
          backup
            ? es.data.copiaDeSeguridadExportadaConFotografias
            : es.data.csvExportadoCorrectamente,
        );
    } catch (e) {
      setError(es.data.noSePudoExportar(String(e)));
    }
  }
  async function importBackup(file?: File) {
    if (!file) return;
    try {
      if (file.size > 250 * 1024 * 1024)
        throw new Error(es.data.laCopiaSupera250Mb);
      setPending(parseBackup(await file.text()));
    } catch (e) {
      setError(String(e));
    }
  }

  return { pending, setPending, download, importBackup };
}
