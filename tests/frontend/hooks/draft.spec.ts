import { expect, test } from "../shared/playwright";
import { savedPreferences } from "../shared/preferences";

test("confirma el abandono y la siguiente puntuación empieza una sesión limpia", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Calculadora", exact: true }).click();
  await page
    .getByRole("button", { name: "Añadir 10 puntos", exact: true })
    .click();
  await page.getByRole("button", { name: "Usar puntuación", exact: true }).click();
  await page.getByLabel("Observaciones · opcional").fill("Sesión sin guardar");
  await page.getByRole("button", { name: "Calculadora", exact: true }).click();
  const confirmation = page.getByRole("dialog", {
    name: "¿Salir sin guardar?",
    exact: true,
  });
  await expect(confirmation).toBeVisible();
  await page
    .getByRole("button", { name: "Seguir editando", exact: true })
    .click();
  await expect(page.getByLabel("Puntuación", { exact: true })).toHaveValue(
    "10",
  );
  await expect(page.getByLabel("Observaciones · opcional")).toHaveValue(
    "Sesión sin guardar",
  );
  await page.getByRole("button", { name: "Calculadora", exact: true }).click();
  await page
    .getByRole("button", { name: "Descartar y salir", exact: true })
    .click();
  await expect(page.locator(".score-main strong")).toHaveText("0");
  await page
    .getByRole("button", { name: "Añadir 9 puntos", exact: true })
    .click();
  await page.getByRole("button", { name: "Usar puntuación", exact: true }).click();
  await expect(page.getByLabel("Puntuación", { exact: true })).toHaveCount(1);
  await expect(page.getByLabel("Puntuación", { exact: true })).toHaveValue("9");
  await expect(page.getByLabel("Observaciones · opcional")).toHaveValue("");
  await page
    .locator(".editor")
    .getByRole("button", { name: "Volver", exact: true })
    .click();
  await expect(confirmation).toBeVisible();
  await page
    .getByRole("button", { name: "Descartar y salir", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Registrar sesión", exact: true })
    .click();
  await expect(page.getByLabel("Puntuación", { exact: true })).toHaveValue("0");
  expect((await savedPreferences(page)).draft).toBeFalsy();
});

test("volver desde la calculadora permite cancelar o descartar solo el cálculo", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Registrar sesión", exact: true })
    .click();
  await page.getByLabel("Observaciones · opcional").fill("Conservar sesión");
  await page.getByLabel("Puntuación", { exact: true }).fill("42");
  await page.getByRole("button", { name: "Calcular", exact: true }).click();
  await page
    .getByRole("button", { name: "Añadir 8 puntos", exact: true })
    .click();
  await page.evaluate(() =>
    window.dispatchEvent(new PopStateEvent("popstate")),
  );
  await expect(
    page.getByRole("dialog", { name: "¿Salir sin guardar?" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".score-main strong")).toHaveText("8");
  await page
    .getByRole("button", { name: "Volver al borrador", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Descartar y salir", exact: true })
    .click();
  await expect(page.getByLabel("Puntuación", { exact: true })).toHaveValue(
    "42",
  );
  await expect(page.getByLabel("Observaciones · opcional")).toHaveValue(
    "Conservar sesión",
  );
});
test("limpia borradores antiguos sin borrar la renovación del carnet", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Registrar sesión", exact: true }),
  ).toBeVisible();
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.open("rangelog-preview", 1);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          const transaction = db.transaction("state", "readwrite");
          const store = transaction.objectStore("state");
          const state = store.get("app");
          state.onsuccess = () =>
            store.put(
              {
                ...state.result,
                sessions: state.result?.sessions ?? [],
                preferences: {
                  ...state.result?.preferences,
                  draft: { id: "legacy", notes: "Antiguo" },
                  shots: [10],
                  calculatorTarget: "old-target",
                  licenseRenewalDate: "2027-01-15",
                },
              },
              "app",
            );
          transaction.oncomplete = () => {
            db.close();
            resolve();
          };
          transaction.onerror = () => {
            db.close();
            reject(transaction.error);
          };
        };
      }),
  );
  await page.reload();
  await page.getByRole("button", { name: "Calculadora", exact: true }).click();
  await expect(page.locator(".score-main strong")).toHaveText("0");
  await page.getByRole("button", { name: "Sesiones", exact: true }).click();
  await page
    .getByRole("button", { name: "Registrar sesión", exact: true })
    .click();
  await expect(page.getByLabel("Observaciones · opcional")).toHaveValue("");
  const preferences = await savedPreferences(page);
  expect(preferences.draft).toBeNull();
  expect(preferences.shots).toEqual([]);
  expect(preferences.calculatorTarget).toBeNull();
  expect(preferences.licenseRenewalDate).toBe("2027-01-15");
});
