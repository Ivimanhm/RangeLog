import { mkdir } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { join } from "node:path";

// Capturas de la interfaz vacía; no insertar datos de demostración en producción.
const frontendPath = fileURLToPath(
  new URL("../../src/frontend/", import.meta.url),
);
const require = createRequire(join(frontendPath, "package.json"));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);
const { chromium } = require("@playwright/test");
const screenshotsPath = fileURLToPath(
  new URL("../../docs/screenshots/", import.meta.url),
);
await mkdir(screenshotsPath, { recursive: true });
const server = await createServer({
  root: frontendPath,
  configFile: join(frontendPath, "vite.config.ts"),
  server: { host: "127.0.0.1", port: 1421 },
});
await server.listen();
const browser = await chromium.launch({ channel: "msedge" });
try {
  const page = await browser.newPage({ viewport: { width: 393, height: 852 } });
  await page.goto("http://127.0.0.1:1421");
  await page
    .getByRole("heading", { name: "No hay sesiones", exact: true })
    .waitFor();
  await page.evaluate(() => document.fonts.ready);
  for (const [label, name] of [
    ["Inicio", "home"],
    ["Sesiones", "sessions"],
    ["Calculadora", "calculator"],
    ["Datos", "data"],
  ]) {
    await page.getByRole("button", { name: label, exact: true }).click();
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: join(screenshotsPath, `${name}.png`) });
  }
  await page.getByRole("button", { name: "Inicio", exact: true }).click();
  await page.getByRole("button", { name: "Nueva sesión", exact: true }).click();
  await page.getByLabel("Fecha de la sesión", { exact: true }).focus();
  await page.screenshot({ path: join(screenshotsPath, "editor.png") });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > innerWidth,
  );
  if (overflow) throw new Error("La interfaz desborda horizontalmente.");
} finally {
  await browser.close();
  await server?.close();
}
