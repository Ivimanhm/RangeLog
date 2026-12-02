import { es } from "@/i18n/es";
import type { Session } from "@/models";
import { isCalendarDate } from "./date";
const byteLength = (text: string) => new TextEncoder().encode(text).length;
export function validateSession(value: unknown): asserts value is Session {
  const s = value as Session;
  if (
    !s ||
    typeof s.id !== "string" ||
    !s.id ||
    byteLength(s.id) > 100 ||
    !isCalendarDate(s.date) ||
    !Number.isFinite(s.distance) ||
    s.distance < 0 ||
    s.distance > 5000 ||
    typeof s.notes !== "string" ||
    s.notes.length > 20000 ||
    !Array.isArray(s.targets) ||
    !s.targets.length ||
    s.targets.length > 100
  )
    throw new Error(es.validation.laSesionContieneDatosNoValidos);
  const ids = new Set<string>();
  for (const t of s.targets) {
    if (
      !t ||
      typeof t.id !== "string" ||
      !t.id ||
      byteLength(t.id) > 100 ||
      ids.has(t.id) ||
      !Number.isInteger(t.score) ||
      t.score < 0 ||
      t.score > 100000 ||
      !Array.isArray(t.shots) ||
      t.shots.length > 100000 ||
      t.shots.some((n) => !Number.isInteger(n) || n < 0 || n > 10)
    )
      throw new Error(es.validation.revisaLasPuntuacionesDeLasDianas);
    ids.add(t.id);
    if (
      t.photo != null &&
      (typeof t.photo.name !== "string" ||
        byteLength(t.photo.name) > 1000 ||
        !["image/jpeg", "image/png", "image/webp"].includes(t.photo.mime) ||
        !new RegExp(`^data:${t.photo.mime};base64,[A-Za-z0-9+/]+=*$`).test(
          t.photo.data,
        ) ||
        t.photo.data.length > 14000000)
    )
      throw new Error(es.validation.fotografiaInvalida);
    if (t.photo != null) {
      try {
        const encoded = t.photo.data.split(",")[1];
        const bytes = atob(encoded);
        if (!bytes.length || bytes.length > 10000000 || btoa(bytes) !== encoded)
          throw new Error();
      } catch {
        throw new Error(es.validation.fotografiaInvalida);
      }
    }
  }
}
