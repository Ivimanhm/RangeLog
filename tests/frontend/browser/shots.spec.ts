import { test, expect } from "../shared/playwright";
import { savedPreferences } from "../shared/preferences";

test("se permiten más de diez disparos y las filas quedan centradas con diez casillas como máximo", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "Calculadora", exact: true }).click();
  const add = page.getByRole("button", {
    name: "Añadir 10 puntos",
    exact: true,
  });
  for (let count = 0; count < 23; count++) await add.click();
  await expect(page.locator(".shots > span")).toHaveCount(23);
  await expect(page.locator(".score-main strong")).toHaveText("230");
  const rows = await page.locator(".shots").evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    const groups = new Map<number, DOMRect[]>();
    element.querySelectorAll("span").forEach((span) => {
      const rect = span.getBoundingClientRect();
      const top = Math.round(rect.top);
      if (!groups.has(top)) groups.set(top, []);
      groups.get(top)!.push(rect);
    });
    return [...groups.values()].map((row) => ({
      count: row.length,
      left: row[0].left - bounds.left,
      right: bounds.right - row[row.length - 1].right,
      widths: row.map((box) => box.width),
      heights: row.map((box) => box.height),
    }));
  });
  expect(rows.map((row) => row.count)).toEqual([10, 10, 3]);
  for (const row of rows) {
    expect(Math.abs(row.left - row.right)).toBeLessThanOrEqual(1);
    for (let index = 0; index < row.widths.length; index++)
      expect(
        Math.abs(row.widths[index] - row.heights[index]),
      ).toBeLessThanOrEqual(1);
  }
  await expect(page.locator(".footnote")).toHaveCount(0);
  expect((await savedPreferences(page)).shots).toBeUndefined();
  await page.getByRole("button", { name: "Deshacer último disparo" }).click();
  await expect(page.locator(".shots > span")).toHaveCount(22);
  await page.reload();
  await page.getByRole("button", { name: "Calculadora", exact: true }).click();
  await expect(page.locator(".shots > span")).toHaveCount(0);
});
