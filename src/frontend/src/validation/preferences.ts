import { es } from "@/i18n/es";
import type { Preferences } from "@/models";
import { isCalendarDate } from "./date";

export const isRenewalDate = isCalendarDate;

export function validatePreferences(preferences: Preferences): void {
  const date = preferences.licenseRenewalDate;
  if (date !== undefined && date !== null && !isRenewalDate(date)) {
    throw new Error(es.validation.fechaRenovacionInvalida);
  }
}
