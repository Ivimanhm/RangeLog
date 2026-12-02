import { describe, expect, it } from "vitest";
import { backupPreferences, parseBackup } from "@/services/backup";
import { isRenewalDate, validatePreferences } from "@/validation/preferences";

describe("Fecha de renovación", () => {
  it("valida fechas reales y permite quitar la fecha", () => {
    expect(isRenewalDate("2032-02-29")).toBe(true);
    for (const date of [
      "2030-02-29",
      "2030-04-31",
      "0000-01-01",
      "2030-1-01",
      "",
    ])
      expect(isRenewalDate(date)).toBe(false);
    expect(() =>
      validatePreferences({ licenseRenewalDate: null }),
    ).not.toThrow();
  });
  it("incluye la renovación en la copia y excluye borrador y calculadora", () => {
    const preferences = {
      licenseRenewalDate: "2030-01-15",
      shots: [10],
      draft: null,
      calculatorTarget: "draft-target",
    };
    expect(backupPreferences(preferences)).toEqual({
      licenseRenewalDate: "2030-01-15",
    });
    const restored = parseBackup(
      JSON.stringify({
        format: "rangelog",
        version: 1,
        data: { sessions: [], preferences },
      }),
    );
    expect(restored.preferences).toEqual({ licenseRenewalDate: "2030-01-15" });
    expect(backupPreferences({ shots: [10] })).toEqual({});
  });
  it("rechaza fechas inválidas de las copias antes de restaurar", () => {
    for (const value of ["2030-02-31", 2030, true, {}]) {
      expect(() =>
        parseBackup(
          JSON.stringify({
            format: "rangelog",
            version: 1,
            data: { sessions: [], preferences: { licenseRenewalDate: value } },
          }),
        ),
      ).toThrow();
    }
  });
});
