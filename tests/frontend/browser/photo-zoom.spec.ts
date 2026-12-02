import { expect, test } from "../shared/playwright";
import { fileURLToPath } from "node:url";

test.use({ hasTouch: true, isMobile: true });

test("amplía y desplaza solo la diana, desde editor, detalle y galería", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator('meta[name="viewport"]')).toHaveAttribute(
    "content",
    /user-scalable=no/,
  );
  await expect(page.locator("html")).toHaveCSS("touch-action", "pan-x pan-y");
  await page
    .getByRole("button", { name: "Registrar sesión", exact: true })
    .click();
  await page
    .locator("input[type=file]:not([capture])")
    .setInputFiles(
      fileURLToPath(new URL("../shared/fixtures/target.jpg", import.meta.url)),
    );
  await page
    .getByRole("button", { name: "Ampliar fotografía de diana 1", exact: true })
    .click();
  const viewer = page.getByRole("dialog", {
    name: "Fotografía de la diana",
    exact: true,
  });
  const stage = viewer.locator(".photo-stage");
  await expect(stage).toHaveCSS("touch-action", "none");
  await expect(viewer.locator("output")).toHaveText("100 %");
  await viewer
    .getByRole("button", { name: "Acercar diana", exact: true })
    .click();
  await expect(viewer.locator("output")).toHaveText("150 %");
  await viewer
    .getByRole("button", { name: "Restablecer zoom", exact: true })
    .click();
  const box = (await stage.boundingBox())!;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const client = await page.context().newCDPSession(page);
  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [
      { x: cx - 30, y: cy, id: 1 },
      { x: cx + 30, y: cy, id: 2 },
    ],
  });
  await client.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [
      { x: cx - 70, y: cy, id: 1 },
      { x: cx + 70, y: cy, id: 2 },
    ],
  });
  await client.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect
    .poll(async () =>
      Number((await viewer.locator("output").innerText()).replace(/\D/g, "")),
    )
    .toBeGreaterThan(150);
  const image = stage.locator("img");
  const before = await image.getAttribute("style");
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx + 25, cy + 20, { steps: 3 });
  await page.mouse.up();
  await expect(image).not.toHaveAttribute("style", before!);
  expect(await page.evaluate(() => window.visualViewport?.scale)).toBe(1);
  await viewer.getByRole("button", { name: "Cerrar", exact: true }).click();
  await page
    .getByRole("button", { name: "Guardar sesión", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Ampliar fotografía de diana 1", exact: true })
    .click();
  await expect(viewer.locator("output")).toHaveText("100 %");
  await viewer.getByRole("button", { name: "Cerrar", exact: true }).click();
  await page
    .getByRole("dialog", { name: "Detalle de sesión", exact: true })
    .getByRole("button", { name: "Cerrar", exact: true })
    .click();
  await page.getByRole("button", { name: "Datos", exact: true }).click();
  await page
    .getByRole("button", { name: "Galería de dianas", exact: false })
    .click();
  await page.locator(".gallery-photo").click();
  await viewer
    .getByRole("button", { name: "Acercar diana", exact: true })
    .click();
  await expect(viewer.locator("output")).toHaveText("150 %");
});
