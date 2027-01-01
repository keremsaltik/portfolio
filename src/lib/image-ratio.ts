import { unstable_cache } from "next/cache";
import { imageSize } from "image-size";
import { IMAGE_HOST } from "@/lib/site";

/** Görsel adresi -> en / boy oranı. Okunamayan görsel listede yer almaz. */
export type ImageRatios = Record<string, number>;

const HEADER_BYTES = 128 * 1024; // Boyut dosyanın başında yazar, tamamını indirmeye gerek yok
const TIMEOUT_MS = 1500;

// Yüklenen her dosyanın adı benzersiz olduğu için sonuç süresiz saklanır.
// Hata fırlatılınca sonuç saklanmaz, sonraki istekte yeniden denenir.
const readRatio = unstable_cache(
  async (src: string) => {
    const response = await fetch(src, {
      headers: { Range: `bytes=0-${HEADER_BYTES - 1}` },
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { width, height, orientation = 1 } = imageSize(new Uint8Array(await response.arrayBuffer()));
    if (!width || !height) throw new Error("Boyut bulunamadı");
    // EXIF 5-8: fotoğraf yan kaydedilmiş, tarayıcı döndürerek gösterir
    return orientation >= 5 ? height / width : width / height;
  },
  ["image-ratio"],
);

/** Oranlar sayfayla birlikte gelir, böylece görseller yüklenirken yerleri değişmez. */
export async function getImageRatios(images: string[]): Promise<ImageRatios> {
  const known = [...new Set(images)].filter((src) => URL.canParse(src) && new URL(src).origin === `https://${IMAGE_HOST}`);
  const entries = await Promise.all(
    known.map(async (src) => {
      try {
        return [[src, await readRatio(src)] as const];
      } catch (error) {
        console.error("Görsel oranı okunamadı:", src, error);
        return [];
      }
    }),
  );
  return Object.fromEntries(entries.flat());
}
