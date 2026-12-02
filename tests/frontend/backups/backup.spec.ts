import { expect, test } from "../shared/playwright";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
test("foto, copia completa, restauración y filtro de fechas", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Registrar sesión", exact: true }).click();
  await page.getByLabel("Puntuación", { exact: true }).fill("92");
  await page
    .locator("input[type=file]:not([capture])")
    .setInputFiles(
      fileURLToPath(new URL("../shared/fixtures/target.jpg", import.meta.url)),
    );
  await expect(page.getByAltText("Fotografía de la diana 1")).toBeVisible();
  await page.getByRole("button", { name: "Añadir diana", exact: true }).click();
  await page.getByLabel("Puntuación", { exact: true }).nth(1).fill("88");
  await page.getByRole("button", { name: "Guardar sesión" }).click();
  await page.getByRole("button", { name: "Cerrar", exact: true }).click();
  await page.getByRole("button", { name: "Datos", exact: true }).click();
  await page.getByRole("button", { name: "Exportar / Importar" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Crear copia de seguridad" }).click();
  const saved = await download;
  const path = (await saved.path())!;
  await page.getByRole("button", { name: "Cerrar", exact: true }).click();
  await page.getByRole("button", { name: "Sesiones", exact: true }).click();
  await page.locator(".session-row").click();
  await page.getByRole("button", { name: "Eliminar", exact: true }).click();
  await page
    .getByRole("button", { name: "Eliminar sesión", exact: true })
    .click();
  await page.getByRole("button", { name: "Datos", exact: true }).click();
  await page.getByRole("button", { name: "Exportar / Importar" }).click();
  await page.locator("input[type=file]").setInputFiles({
    name: "rangelog.json",
    mimeType: "application/json",
    buffer: await readFile(path),
  });
  await page.getByRole("button", { name: "Sustituir datos" }).click();
  await expect(
    page.getByRole("dialog", { name: "¿Restaurar esta copia?", exact: true }),
  ).not.toBeVisible();
  await page.getByRole("button", { name: "Cerrar", exact: true }).click();
  await page.getByRole("button", { name: "Galería de dianas" }).click();
  await expect(page.locator(".gallery-photo img")).toHaveCount(1);
  await expect(page.locator(".gallery-caption")).toContainText("92");
  await page.getByRole("button", { name: "Cerrar", exact: true }).click();
  await page.getByRole("button", { name: "Sesiones", exact: true }).click();
  await expect(page.locator(".session-score")).toHaveText("180");
  await page.getByRole("button", { name: "Filtrar sesiones" }).click();
  await page.getByLabel("Hasta", { exact: true }).fill("2000-01-01");
  await expect(page.getByText("No hay sesiones en estas fechas")).toBeVisible();
});
