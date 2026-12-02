import { es } from "@/i18n/es";
import type { Photo } from "@/models";
export async function readPhoto(file: File): Promise<Photo> {
  if (file.size > 25 * 1024 * 1024 || !file.type.startsWith("image/"))
    throw new Error(es.files.seleccionaUnaImagenDeMenosDe25Mb);
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error(es.files.noSePudoAbrirLaFotografia));
      i.src = url;
    });
    const scale = Math.min(1, 1920 / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return {
      data: canvas.toDataURL("image/jpeg", 0.88),
      name: file.name.replace(/\.[^.]+$/, "") + ".jpg",
      mime: "image/jpeg",
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}
