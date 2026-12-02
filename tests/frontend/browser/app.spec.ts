import { expect, test } from "../shared/playwright";
test("sesión con calculadora, edición, recarga y eliminación confirmada", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "No hay sesiones", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Registrar sesión", exact: true })
    .click();
  await expect(page.getByLabel("Distancia · metros")).toHaveValue("25");
  await expect(page.locator(".target-card h3")).toContainText("Diana 1");
  await page
    .getByLabel("Observaciones · opcional")
    .fill("Sesión de prueba local");
  await page.getByRole("button", { name: "Calcular", exact: true }).click();
  await page
    .getByRole("button", { name: "Añadir 10 puntos", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Añadir 9 puntos", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Añadir 8 puntos", exact: true })
    .click();
  await page.getByRole("button", { name: "Deshacer último disparo" }).click();
  await page.getByRole("button", { name: "Usar puntuación", exact: true }).click();
  await expect(page.getByLabel("Observaciones · opcional")).toHaveValue(
    "Sesión de prueba local",
  );
  await expect(page.getByLabel("Puntuación", { exact: true })).toHaveValue(
    "19",
  );
  await page.getByRole("button", { name: "Guardar sesión" }).click();
  await expect(page.locator(".toast")).toHaveText("Sesión guardada.");
  await page.getByRole("button", { name: "Cerrar aviso", exact: true }).click();
  await expect(page.locator(".toast")).toHaveCount(0);
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.locator(".detail-target h4")).toContainText("Diana 1");
  await expect(
    page.getByText("Sesión de prueba local", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Cerrar", exact: true }).click();
  await page.reload();
  await expect(
    page.getByText("Sesión de prueba local", { exact: true }),
  ).not.toBeVisible();
  await page.getByRole("button", { name: "Sesiones", exact: true }).click();
  await page.locator(".session-row").click();
  await page.getByRole("button", { name: "Editar sesión" }).click();
  await page.getByLabel("Puntuación", { exact: true }).fill("96");
  await page.getByRole("button", { name: "Guardar sesión" }).click();
  await expect(page.locator(".toast")).toHaveText("Cambios guardados.");
  await page.getByRole("button", { name: "Eliminar", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "¿Eliminar esta sesión?" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Eliminar sesión", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "No hay sesiones", exact: true }),
  ).toBeVisible();
});
test("reinicia el cálculo al cambiar de pantalla y conserva el reinicio al recargar", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Calculadora", exact: true }).click();
  await page
    .getByRole("button", { name: "Añadir 10 puntos", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Añadir 0 puntos", exact: true })
    .click();
  await page.getByRole("button", { name: "Inicio", exact: true }).click();
  await expect(
    page.getByRole("dialog", { name: "¿Salir sin guardar?" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Descartar y salir", exact: true })
    .click();
  await page.getByRole("button", { name: "Calculadora", exact: true }).click();
  await expect(page.locator(".score-main strong")).toHaveText("0");
  await expect(page.locator(".shots>span")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Usar puntuación", exact: true }),
  ).toBeDisabled();
  await page.reload();
  await page.getByRole("button", { name: "Calculadora", exact: true }).click();
  await expect(page.locator(".score-main strong")).toHaveText("0");
  await expect(page.locator(".shots>span")).toHaveCount(0);
});
