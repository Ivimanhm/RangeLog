import { es } from "@/i18n/es";
import { isTauri } from "@tauri-apps/api/core";
export async function exportFile(name: string, text: string, mime: string) {
  if (isTauri()) {
    const [{ save }, { writeTextFile }] = await Promise.all([
      import("@tauri-apps/plugin-dialog"),
      import("@tauri-apps/plugin-fs"),
    ]);
    const path = await save({
      defaultPath: name,
      filters: [
        {
          name: mime === "text/csv" ? es.files.csv : es.files.copiaDeRangelog,
          extensions: [name.split(".").pop()!],
        },
      ],
    });
    if (!path) return false;
    await writeTextFile(path, text);
    return true;
  }
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return true;
}
