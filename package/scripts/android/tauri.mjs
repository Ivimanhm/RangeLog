import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Tauri y Gradle comparten las mismas rutas, independientemente del directorio de llamada.
const frontendPath = fileURLToPath(
  new URL("../../../src/frontend/", import.meta.url),
);
const backendPath = resolve(frontendPath, "../backend");
const require = createRequire(join(frontendPath, "package.json"));
const cli = join(
  dirname(require.resolve("@tauri-apps/cli/package.json")),
  "tauri.js",
);
const useCargo = process.env.RANGELOG_TAURI_RUNNER === "cargo";
const result = spawnSync(
  useCargo ? "cargo" : process.execPath,
  useCargo
    ? ["tauri", ...process.argv.slice(2)]
    : [cli, ...process.argv.slice(2)],
  {
    cwd: frontendPath,
    env: {
      ...process.env,
      TAURI_APP_PATH: backendPath,
      TAURI_FRONTEND_PATH: frontendPath,
    },
    stdio: "inherit",
  },
);
if (result.error) {
  console.error(`No se pudo ejecutar Tauri: ${result.error.message}`);
}
process.exitCode = result.status ?? 1;
