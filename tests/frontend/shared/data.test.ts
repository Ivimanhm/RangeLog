import { newSession, ordered, total } from "@/utils/session";
import { parseBackup } from "@/services/backup";
import { toCsv } from "@/services/csv";
import { validateSession } from "@/validation/session";
import { es } from "@/i18n/es";
import { describe, expect, it } from "vitest";
describe("Datos de sesiones y copias", () => {
  it("rechaza archivos mal formados con un mensaje de copia incompatible", () => {
    for (const text of [
      "null",
      "false",
      "42",
      '"texto"',
      "[]",
      "{}",
      "{incompleto",
    ]) {
      expect(() => parseBackup(text)).toThrow(es.backup.copiaIncompatible);
    }
  });
  it("rechaza fechas y límites que Android tampoco admite", () => {
    const s = newSession();
    s.date = "0000-01-01";
    expect(() => validateSession(s)).toThrow();
    s.date = "2028-02-29";
    expect(() => validateSession(s)).not.toThrow();
    s.targets[0].id = "á".repeat(51);
    expect(() => validateSession(s)).toThrow();
    s.targets[0].id = "a".repeat(100);
    s.targets[0].shots = Array<number>(100001).fill(0);
    expect(() => validateSession(s)).toThrow();
    s.targets[0].shots = [10, 0];
    expect(() => validateSession(s)).not.toThrow();
  });
  it("rechaza fotos con base64 incorrecto o nombre demasiado largo", () => {
    const s = newSession();
    const photo = {
      data: "data:image/jpeg;base64,a",
      name: "diana.jpg",
      mime: "image/jpeg",
    };
    s.targets[0].photo = photo;
    expect(() => validateSession(s)).toThrow(es.validation.fotografiaInvalida);
    photo.data = "data:image/jpeg;base64,aGVsbG8";
    expect(() => validateSession(s)).toThrow(es.validation.fotografiaInvalida);
    photo.data = "data:image/jpeg;base64,aGVsbG8=";
    photo.name = "á".repeat(501);
    expect(() => validateSession(s)).toThrow(es.validation.fotografiaInvalida);
    photo.name = "diana.jpg";
    expect(() => validateSession(s)).not.toThrow();
  });
  it("suma varias dianas y ordena sesiones por fecha", () => {
    const a = newSession();
    a.date = "2026-01-03";
    a.targets[0].score = 92;
    a.targets.push({ ...a.targets[0], id: crypto.randomUUID(), score: 88 });
    const b = newSession();
    b.date = "2026-11-30";
    expect(total(a)).toBe(180);
    expect(ordered([a, b])[0].id).toBe(b.id);
  });
  it("restaura fotos y valida la copia antes de cambiar datos", () => {
    const s = newSession();
    s.targets[0].photo = {
      data: "data:image/jpeg;base64,aGVsbG8=",
      name: "diana.jpg",
      mime: "image/jpeg",
    };
    const text = JSON.stringify({
      format: "rangelog",
      version: 1,
      data: { sessions: [s], preferences: { shots: [10] } },
    });
    expect(parseBackup(text).sessions[0].targets[0].photo).toEqual(
      s.targets[0].photo,
    );
    expect(parseBackup(text).preferences).toEqual({});
    expect(() =>
      parseBackup(text.replace('"version":1', '"version":3')),
    ).toThrow();
  });
  it("rechaza puntuaciones, fechas imposibles, fotografías y duplicados", () => {
    const s = newSession();
    s.date = "2026-02-31";
    expect(() => validateSession(s)).toThrow();
    s.date = "2026-11-30";
    s.targets[0].score = -1;
    expect(() => validateSession(s)).toThrow();
    s.targets[0].score = 0;
    s.targets[0].shots = [11];
    expect(() => validateSession(s)).toThrow();
    s.targets[0].shots = [];
    expect(() =>
      parseBackup(
        JSON.stringify({
          format: "rangelog",
          version: 1,
          data: { sessions: [s, s], preferences: {} },
        }),
      ),
    ).toThrow();
  });
  it("exporta CSV con comillas, saltos y protección frente a fórmulas", () => {
    const s = newSession();
    s.notes = '=SUM(A1)\n"Prueba";';
    const csv = toCsv([s]);
    expect(csv).toContain('"\'=SUM(A1)\n""Prueba"";"');
    expect(csv).toContain('"Fecha";"Distancia (m)"');
  });
});
