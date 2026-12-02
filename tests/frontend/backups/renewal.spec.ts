import { test, expect } from "../shared/playwright";
import { savedPreferences } from "../shared/preferences";
import { readFile } from "node:fs/promises";

test("la renovación persiste, se incluye en la copia y se quita con confirmación", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Datos", exact: true }).click();
  await expect(
    page.getByText("Renovación del carnet", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Mes de renovación").fill("2030-01");
  await page
    .getByRole("button", { name: "15 de enero de 2030", exact: true })
    .click();
  await expect
    .poll(async () => (await savedPreferences(page)).licenseRenewalDate)
    .toBe("2030-01-15");
  await page.reload();
  await page.getByRole("button", { name: "Datos", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "15 de enero de 2030", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByText("Datos guardados en este dispositivo."),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Exportar / Importar" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Crear copia de seguridad" }).click();
  const backup = await readFile((await (await download).path())!);
  expect(JSON.parse(backup.toString()).data.preferences).toEqual({
    licenseRenewalDate: "2030-01-15",
  });
  await page.getByRole("button", { name: "Cerrar", exact: true }).click();
  await page.getByRole("button", { name: "Quitar fecha", exact: true }).click();
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();
  await expect(
    page.getByText("15 de enero de 2030", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Quitar fecha", exact: true }).click();
  await page
    .getByRole("dialog", {
      name: "¿Quitar la fecha de renovación?",
      exact: true,
    })
    .getByRole("button", { name: "Quitar fecha", exact: true })
    .click();
  await expect
    .poll(async () => (await savedPreferences(page)).licenseRenewalDate)
    .toBeNull();
  await expect(
    page.getByText("Sin fecha seleccionada", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Exportar / Importar" }).click();
  await page.locator("input[type=file]").setInputFiles({
    name: "renovacion.json",
    mimeType: "application/json",
    buffer: backup,
  });
  const restore = page.getByRole("dialog", {
    name: "¿Restaurar esta copia?",
    exact: true,
  });
  await expect(
    restore.getByText("15 de enero de 2030", { exact: true }),
  ).toBeVisible();
  await restore.getByRole("button", { name: "Sustituir datos" }).click();
  await expect(restore).not.toBeVisible();
  await page.getByRole("button", { name: "Cerrar", exact: true }).click();
  await expect
    .poll(async () => (await savedPreferences(page)).licenseRenewalDate)
    .toBe("2030-01-15");
  await expect(
    page.getByText("15 de enero de 2030", { exact: true }),
  ).toBeVisible();
});
