import { expect, test } from "../shared/playwright";

for (const destination of ["Inicio", "Sesiones", "Calculadora", "Datos"]) {
  test(`sale a ${destination} tras confirmar y permite seguir navegando`, async ({
    page,
  }) => {
    await page.goto("/");
    await page
      .getByRole("button", { name: "Registrar sesión", exact: true })
      .click();
    await page.getByLabel("Observaciones · opcional").fill("Pendiente");
    await page.getByRole("button", { name: destination, exact: true }).click();
    await expect(
      page.getByRole("dialog", { name: "¿Salir sin guardar?", exact: true }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Descartar y salir", exact: true })
      .click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: destination, exact: true }),
    ).toHaveAttribute("aria-current", "page");
    for (const next of ["Datos", "Inicio", "Calculadora", "Sesiones"]) {
      await page.getByRole("button", { name: next, exact: true }).click();
      await expect(
        page.getByRole("button", { name: next, exact: true }),
      ).toHaveAttribute("aria-current", "page");
    }
  });
}
