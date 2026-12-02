import { expect, test } from "../shared/playwright";

test.use({ viewport: { width: 360, height: 800 } });

test("las barras están ocultas y se puede desplazar la página y los diálogos", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "No hay sesiones", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".version-badge")).toHaveText("v1.0.0");
  await expect(page.locator(".version-badge")).toHaveAttribute(
    "title",
    "Versión 1.0.0",
  );
  await expect(page.locator("html")).toHaveCSS("scrollbar-width", "none");
  expect(
    await page
      .locator("html")
      .evaluate(
        (element) => getComputedStyle(element, "::-webkit-scrollbar").display,
      ),
  ).toBe("none");
  await page.mouse.wheel(0, 400);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(0);
  await page.setViewportSize({ width: 360, height: 420 });
  await page.getByRole("button", { name: "Datos", exact: true }).click();
  await page
    .getByRole("button", { name: "Exportar / Importar", exact: false })
    .click();
  const dialog = page.getByRole("dialog", {
    name: "Exportar / Importar",
    exact: true,
  });
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveCSS("scrollbar-width", "none");
  expect(
    await dialog.evaluate(
      (element) => getComputedStyle(element, "::-webkit-scrollbar").display,
    ),
  ).toBe("none");
  expect(
    await dialog.evaluate(
      (element) => element.scrollHeight - element.clientHeight,
    ),
  ).toBeGreaterThan(0);
  await dialog.hover();
  await page.mouse.wheel(0, 200);
  await expect
    .poll(() => dialog.evaluate((element) => element.scrollTop))
    .toBeGreaterThan(0);
});

test("los campos muestran un único indicador de foco y textos directos", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "No hay sesiones", exact: true }),
  ).toBeVisible();
  await expect(page.locator("body")).not.toContainText(
    "Sin conexión. Siempre contigo.",
  );
  await expect(page.locator("body")).not.toContainText(
    "Toda trayectoria tiene un comienzo",
  );
  await expect(page.locator(".hero-caption")).toHaveCount(0);
  await page.getByRole("button", { name: "Registrar sesión", exact: true }).click();
  for (const label of [
    "Fecha de la sesión",
    "Distancia · metros",
    "Observaciones · opcional",
  ]) {
    const field = page.getByLabel(label, { exact: true });
    await field.focus();
    await expect(field).toBeFocused();
    await expect(field.locator("..")).toHaveCSS("outline-style", "none");
    await expect(field).toHaveCSS("outline-width", "2px");
    await expect(field).toHaveCSS("outline-offset", "-2px");
    await expect(field).toHaveCSS("box-shadow", "none");
    await expect(field).toHaveCSS("transition-duration", "0s");
  }
});

for (const viewport of [
  { width: 360, height: 800 },
  { width: 384, height: 748 },
]) {
  test(`el inicio muestra la acción principal en ${viewport.width} × ${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "No hay sesiones", exact: true }),
    ).toBeVisible();
    const layout = await page.evaluate(() => {
      const hero = document.querySelector(".hero")!.getBoundingClientRect();
      const navigation = document
        .querySelector(".bottom-nav")!
        .getBoundingClientRect();
      const placeholder = document
        .querySelector(".chart-placeholder")!
        .getBoundingClientRect();
      const action = document
        .querySelector("main > .button.primary")!
        .getBoundingClientRect();
      return {
        heroHeight: hero.height,
        navigationHeight: navigation.height,
        navigationBottom: navigation.bottom,
        height: innerHeight,
        placeholderHeight: placeholder.height,
        actionBottom: action.bottom,
        navigationTop: navigation.top,
      };
    });
    expect(layout.heroHeight).toBeLessThanOrEqual(200);
    expect(layout.navigationHeight).toBeLessThanOrEqual(72);
    expect(
      Math.abs(layout.navigationBottom - layout.height),
    ).toBeLessThanOrEqual(1);
    expect(layout.placeholderHeight).toBeLessThanOrEqual(100);
    expect(layout.actionBottom).toBeLessThanOrEqual(layout.navigationTop);
    const buttonHeights = await page
      .locator(".bottom-nav button")
      .evaluateAll((buttons) =>
        buttons.map((button) => button.getBoundingClientRect().height),
      );
    expect(Math.min(...buttonHeights)).toBeGreaterThanOrEqual(44);
  });
}

test("las pantallas caben en 360 px y los filtros compartidos se pueden limpiar", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "No hay sesiones", exact: true }),
  ).toBeVisible();
  const hero = await page.locator(".hero-art").boundingBox();
  for (const name of ["Inicio", "Sesiones", "Calculadora", "Datos"]) {
    await page.getByRole("button", { name, exact: true }).click();
    const art = await page.locator(".hero-art").boundingBox();
    expect(art?.width).toBe(hero?.width);
    expect(art?.height).toBe(hero?.height);
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(360);
  }
  await page.getByLabel("Mes de renovación").fill("2026-01");
  await page
    .getByRole("button", { name: "Estadísticas", exact: false })
    .click();
  await page.getByRole("button", { name: "Cerrar", exact: true }).click();
  await expect(page.getByLabel("Mes de renovación")).toHaveValue("2026-01");
  await page.getByRole("button", { name: "Sesiones", exact: true }).click();
  await page.getByRole("button", { name: "Filtrar sesiones" }).click();
  await page.getByLabel("Desde", { exact: true }).fill("2026-01-01");
  await page.getByLabel("Hasta", { exact: true }).fill("2026-01-31");
  await page.getByRole("button", { name: "Quitar filtros" }).click();
  await expect(page.getByLabel("Desde", { exact: true })).toHaveValue("");
  await expect(page.getByLabel("Hasta", { exact: true })).toHaveValue("");
  await page
    .getByRole("button", { name: "Registrar sesión", exact: true })
    .first()
    .click();
  await expect(page.getByLabel("Observaciones · opcional")).toBeVisible();
  const editorArt = await page.locator(".hero-art").boundingBox();
  expect(editorArt?.width).toBe(hero?.width);
  expect(editorArt?.height).toBe(hero?.height);
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(360);
});
