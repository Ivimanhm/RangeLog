import { test, expect } from "../shared/playwright";
import { readFile } from "node:fs/promises";

test("la confirmación de borrado no pasa a otra sesión", async ({ page }) => {
  await page.goto("/");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Registrar sesión");
  await click("Guardar sesión");
  await click("Eliminar");
  await click("Eliminar sesión");
  await click("Registrar sesión");
  await click("Guardar sesión");
  await expect(
    page.getByRole("dialog", { name: "Detalle de sesión", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("dialog", { name: "¿Eliminar esta sesión?", exact: true }),
  ).toHaveCount(0);
});
test("la exportación general usa todas las sesiones aunque estadísticas tenga filtros", async ({
  page,
}) => {
  await page.goto("/");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Registrar sesión");
  await page.getByLabel("Observaciones · opcional").fill("Registro exportado");
  await click("Guardar sesión");
  await click("Cerrar");
  await click("Datos");
  await page.getByRole("button", { name: /Estadísticas/ }).click();
  await page.getByLabel("Hasta", { exact: true }).fill("2000-01-01");
  await click("Cerrar");
  await page.getByRole("button", { name: /Exportar \/ Importar/ }).click();
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: /Exportar 1 sesiones en CSV/ })
    .click();
  const file = await download;
  expect(await readFile((await file.path())!, "utf8")).toContain(
    "Registro exportado",
  );
});
test("guardar y salir registra la sesión y abre la página elegida", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Registrar sesión", exact: true })
    .click();
  await page
    .getByLabel("Observaciones · opcional")
    .fill("Guardar antes de salir");
  await page.getByRole("button", { name: "Datos", exact: true }).click();
  await page
    .getByRole("button", { name: "Guardar y salir", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Datos", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await page.getByRole("button", { name: "Sesiones", exact: true }).click();
  await page.locator(".session-row").click();
  await expect(
    page.getByText("Guardar antes de salir", { exact: true }),
  ).toBeVisible();
});
