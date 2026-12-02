import type { AppData } from "@/models";
import { newSession } from "@/utils/session";
import { repository } from "@/repositories";
import { browserRepository } from "@/repositories/browser";
import { tauriRepository } from "@/repositories/tauri";
import { storage } from "@/services/storage";
import { beforeEach, describe, expect, it, vi } from "vitest";

const native = vi.hoisted(() => ({ active: true, invoke: vi.fn() }));
vi.mock("@tauri-apps/api/core", () => ({
  isTauri: () => native.active,
  invoke: native.invoke,
}));

describe("Adaptadores de persistencia", () => {
  beforeEach(() => {
    native.active = true;
    native.invoke.mockReset();
    native.invoke.mockResolvedValue(undefined);
  });

  it("selecciona SQLite mediante Tauri o la vista previa de navegador", () => {
    expect(repository()).toBe(tauriRepository);
    native.active = false;
    expect(repository()).toBe(browserRepository);
  });

  it("conserva los cinco nombres de comandos y sus argumentos", async () => {
    const session = newSession();
    const data: AppData = { sessions: [session], preferences: {} };
    const patch = { shots: [10, 9] };
    native.invoke.mockResolvedValueOnce(data);
    await expect(storage.load()).resolves.toEqual(data);
    await storage.save(session);
    await storage.remove(session.id);
    await storage.preferences(patch);
    await storage.restore(data);
    expect(native.invoke.mock.calls).toEqual([
      ["load_state"],
      ["save_session", { session }],
      ["delete_session", { id: session.id }],
      ["set_preferences", { patch }],
      ["restore_backup", { data }],
    ]);
  });

  it("rechaza una sesión inválida antes de llamar al backend", async () => {
    const session = newSession();
    session.targets[0].score = -1;
    await expect(storage.save(session)).rejects.toThrow();
    expect(native.invoke).not.toHaveBeenCalled();
  });

  it("propaga los errores de persistencia al controlador", async () => {
    native.invoke.mockRejectedValueOnce(new Error("Error de prueba"));
    await expect(storage.load()).rejects.toThrow("Error de prueba");
  });
});
