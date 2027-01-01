import { useState, type MouseEvent } from "react";
import { ArrowLeft, ArrowRight, Star, Trash2 } from "lucide-react";

interface Props {
  images: string[];
  /** Proje ana sayfada büyük kartta mı: yalnızca onlar kapak gösterir */
  hasCover: boolean;
  onChange: (update: (images: string[]) => string[]) => void;
}

const BUTTON = "h-11 inline-flex items-center justify-center rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold transition-colors disabled:opacity-25";

function moveItem(images: string[], from: number, to: number) {
  const result = [...images];
  result.splice(to, 0, ...result.splice(from, 1));
  return result;
}

/** Aynı adres iki kez eklenmişse de anahtarlar benzersiz kalır */
const withKeys = (images: string[]) =>
  images.map((url, index) => ({ url, key: `${url}#${images.slice(0, index).filter((other) => other === url).length}` }));

/** Proje görsellerini sıralar ve siler. Değişiklik yalnızca formdadır, Kaydet'e basınca yayına girer. */
export function ProjectImages({ images, hasCover, onChange }: Props) {
  const [announcement, setAnnouncement] = useState("");

  const move = (event: MouseEvent<HTMLButtonElement>, from: number, to: number) => {
    const item = event.currentTarget.closest("li");
    onChange((current) => moveItem(current, from, to));
    setAnnouncement(`Görsel ${to + 1}. sıraya taşındı.`);
    requestAnimationFrame(() => {
      // Basılan düğme kapandıysa veya kalktıysa klavye odağı görselde kalsın
      const active = document.activeElement;
      if (!active || active === document.body || active.matches(":disabled")) item?.focus({ preventScroll: true });
      item?.scrollIntoView({ block: "nearest" });
    });
  };

  const remove = (index: number) => {
    onChange((current) => current.filter((_, i) => i !== index));
    setAnnouncement(`${index + 1}. görsel listeden çıkarıldı.`);
  };

  return (
    <>
      <p role="status" className="sr-only">{announcement}</p>
      <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3 p-2 sm:p-3.5 bg-zinc-950 border border-zinc-800 rounded-2xl">
        {withKeys(images).map(({ url, key }, index) => {
          const number = index + 1;
          const isFirst = index === 0;
          return (
            <li
              key={key}
              tabIndex={-1}
              aria-label={`${number}. görsel${isFirst && hasCover ? ", kapak" : ""}`}
              className={`flex flex-col gap-1.5 p-1.5 rounded-xl border bg-zinc-900 scroll-mt-24 scroll-mb-24 ${isFirst && hasCover ? "border-amber-400" : "border-zinc-700"}`}
            >
              <div className="relative h-56 flex items-center justify-center">
                <img src={url} alt="" className="max-w-full max-h-full rounded-lg" />
                {isFirst && (
                  <span
                    className={`absolute top-1 left-1 inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-bold shadow-md ${
                      hasCover ? "bg-amber-400 text-zinc-950" : "bg-zinc-700 text-zinc-100"
                    }`}
                  >
                    {hasCover && <Star className="w-3.5 h-3.5 fill-current" />} {hasCover ? "Kapak" : "İlk görsel"}
                  </span>
                )}
              </div>
              <div className="mt-auto flex items-center gap-1">
                <button type="button" onClick={(e) => move(e, index, index - 1)} disabled={isFirst} aria-label={`${number}. görseli sola taşı`} className={`${BUTTON} flex-1`}>
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span aria-hidden="true" className="min-w-6 text-center text-xs font-mono text-zinc-400">{number}</span>
                <button type="button" onClick={(e) => move(e, index, index + 1)} disabled={number === images.length} aria-label={`${number}. görseli sağa taşı`} className={`${BUTTON} flex-1`}>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center justify-end gap-1">
                {!isFirst && (
                  <button
                    type="button"
                    onClick={(e) => move(e, index, 0)}
                    aria-label={`${hasCover ? "Kapak yap" : "Başa al"}: ${number}. görsel`}
                    className={`${BUTTON} flex-1`}
                  >
                    {hasCover ? "Kapak yap" : "Başa al"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => remove(index)}
                  aria-label={`${number}. görseli sil`}
                  title="Bu görseli sil"
                  className={`${BUTTON} w-11 shrink-0 text-red-400 hover:text-red-300`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
