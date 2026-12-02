import { es } from "@/i18n/es";
import type { AppData, Backup, Preferences } from "@/models";
import { validateSession } from "@/validation/session";
import { validatePreferences } from "@/validation/preferences";

export function backupPreferences(preferences: Preferences): Preferences {
  validatePreferences(preferences);
  return typeof preferences.licenseRenewalDate === "string"
    ? { licenseRenewalDate: preferences.licenseRenewalDate }
    : {};
}
export function parseBackup(text: string): AppData {
  let b: Backup;
  try {
    b = JSON.parse(text) as Backup;
  } catch {
    throw new Error(es.backup.copiaIncompatible);
  }
  if (
    !b ||
    typeof b !== "object" ||
    b.format !== "rangelog" ||
    b.version !== 1 ||
    !Array.isArray(b.data?.sessions) ||
    !b.data.preferences ||
    typeof b.data.preferences !== "object" ||
    Array.isArray(b.data.preferences)
  )
    throw new Error(es.backup.copiaIncompatible);
  const ids = new Set<string>();
  const targets = new Set<string>();
  b.data.sessions.forEach((s) => {
    validateSession(s);
    if (ids.has(s.id))
      throw new Error(es.backup.laCopiaContieneSesionesDuplicadas);
    ids.add(s.id);
    s.targets.forEach((t) => {
      if (targets.has(t.id))
        throw new Error(es.backup.laCopiaContieneDianasDuplicadas);
      targets.add(t.id);
    });
  });
  // Los estados transitorios no se restauran desde archivos externos.
  b.data.preferences = backupPreferences(b.data.preferences);
  return b.data;
}
