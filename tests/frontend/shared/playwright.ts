import { createRequire } from "node:module";

// Reutilizar la instalación del frontend sin duplicar dependencias en tests.
const require = createRequire(
  new URL("../../../src/frontend/package.json", import.meta.url),
);
const playwright: typeof import("@playwright/test") = require("@playwright/test");

export const { test, expect } = playwright;
