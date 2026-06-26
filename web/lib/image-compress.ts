/**
 * Comprime uma imagem no browser antes do upload: redimensiona para um máximo
 * e re-codifica em WebP (mais leve). Se algo falhar, devolve o ficheiro original.
 */
export async function compressImage(file: File, maxDim = 1280, quality = 0.8): Promise<File> {
  if (typeof window === "undefined" || !file.type.startsWith("image/")) return file;
  // GIFs animados perdiam a animação ao re-codificar — deixa passar.
  if (file.type === "image/gif") return file;

  try {
    const bitmap = await createImageBitmap(file);
    let { width, height } = bitmap;
    if (width > maxDim || height > maxDim) {
      const scale = Math.min(maxDim / width, maxDim / height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", quality));
    if (!blob || blob.size >= file.size) return file; // se não ficou menor, mantém o original

    const name = file.name.replace(/\.[^.]+$/, "") + ".webp";
    return new File([blob], name, { type: "image/webp" });
  } catch {
    return file;
  }
}
