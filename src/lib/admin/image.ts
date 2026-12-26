import "server-only";

const MAX_BYTES = 8 * 1024 * 1024;

/** Identifies an image by its first bytes; the file name and declared type are not trusted. SVG is refused because it can carry scripts. */
function sniff(b: Uint8Array): { ext: string; type: string } | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  if (b[0] === 0x89 && ascii(1, 4) === "PNG") return { ext: "png", type: "image/png" };
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { ext: "webp", type: "image/webp" };
  if (ascii(4, 8) === "ftyp" && /avi[fs]/.test(ascii(8, 12))) return { ext: "avif", type: "image/avif" };
  return null;
}

export async function readImage(file: unknown): Promise<{ name: string; type: string; bytes: Uint8Array } | { error: string }> {
  if (!(file instanceof File) || file.size === 0) return { error: "파일을 선택해 주세요." };
  if (file.size > MAX_BYTES) return { error: "8MB 이하의 이미지를 올려 주세요." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = sniff(bytes);
  if (!kind) return { error: "JPG, PNG, WebP, AVIF 이미지만 올릴 수 있습니다." };
  return { name: `${crypto.randomUUID()}.${kind.ext}`, type: kind.type, bytes };
}
