"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { ImageRatios } from "@/lib/image-ratio";
import type { Translations } from "@/lib/i18n";
import { Icon } from "./icon";
import { RemoteImage } from "./remote-image";

interface Props {
  images: string[];
  title: string;
  ratios: ImageRatios;
  joined?: number[];
  t: Translations["projects"];
}

const EDGE = 4; // Kaydırma konumu kesirli olabildiği için pay
const DEFAULT_RATIO = 9 / 19.5; // Oranı bilinmeyen görsel yüklenene kadar telefon ekranı sayılır

/** home.css'teki .shot genişliğinin piksel karşılığı; tarayıcı uygun boyutta dosya seçsin diye */
function shotSizes(ratio: number) {
  const width = Math.min(640, 520 * ratio);
  return `(max-width: 520px) 270px, (min-width: 1680px) ${Math.ceil(width * 1.4)}px, ${Math.ceil(width)}px`;
}

export function Gallery({ images, title, ratios, joined = [], t }: Props) {
  const strip = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(1);
  const [scrollable, setScrollable] = useState(images.length > 1);
  // Sunucuda okunamayan oranlar (başka adresteki görseller) yüklenince tamamlanır
  const [loadedRatios, setLoadedRatios] = useState<ImageRatios>({});

  const offsets = (el: HTMLElement) => {
    const items = Array.from(el.children) as HTMLElement[];
    return items.map((item) => item.offsetLeft - items[0].offsetLeft);
  };
  const atEnd = (el: HTMLElement) => el.scrollLeft + el.clientWidth >= el.scrollWidth - EDGE;

  const update = () => {
    const el = strip.current;
    if (!el) return;
    const lefts = offsets(el);
    const last = el.lastElementChild as HTMLElement;
    const allVisible = lefts[lefts.length - 1] + last.offsetWidth <= el.clientWidth + EDGE;
    setScrollable(!allVisible);
    // Genişlikler farklı olabilir: sol kenara en yakın görsel sayılır
    const distances = lefts.map((left) => Math.abs(left - el.scrollLeft));
    setCurrent(atEnd(el) ? images.length : distances.indexOf(Math.min(...distances)) + 1);
  };

  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  });

  // Sonda "sonraki" başa, başta "önceki" sona döner
  const move = (direction: 1 | -1) => {
    const el = strip.current;
    if (!el) return;
    const left =
      direction === 1
        ? atEnd(el)
          ? 0
          : offsets(el).find((offset) => offset > el.scrollLeft + EDGE) ?? el.scrollWidth
        : el.scrollLeft < EDGE
          ? el.scrollWidth
          : offsets(el).findLast((offset) => offset < el.scrollLeft - EDGE) ?? 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div className="gallery">
      <div className="gallery-head">
        <h3>{t.screenshots}</h3>
        {scrollable && (
          <div className="gallery-nav">
            <span className="gallery-count">
              {current} / {images.length}
            </span>
            <button type="button" aria-label={t.previous} onClick={() => move(-1)}>
              <Icon path="M15 5l-7 7l7 7" />
            </button>
            <button type="button" aria-label={t.next} onClick={() => move(1)}>
              <Icon path="M9 5l7 7l-7 7" />
            </button>
          </div>
        )}
      </div>
      <div ref={strip} className="strip" tabIndex={0} role="region" aria-label={`${title}: ${t.screenshots}`} onScroll={update}>
        {images.map((src, i) => {
          const joins = [joined.includes(i + 1) && images[i + 1] && "joins-next", joined.includes(i) && "joins-previous"];
          const ratio = ratios[src] ?? loadedRatios[src];
          return (
            <div
              key={`${src}-${i}`}
              className={["shot", ...joins].filter(Boolean).join(" ")}
              style={{ "--ratio": ratio ?? DEFAULT_RATIO } as CSSProperties}
            >
              <RemoteImage
                src={src}
                alt={`${title} ${t.screenshot} ${i + 1}`}
                fill
                sizes={shotSizes(ratio ?? DEFAULT_RATIO)}
                onLoad={
                  ratio
                    ? undefined
                    : ({ currentTarget: { naturalWidth, naturalHeight } }) => {
                        if (naturalHeight) setLoadedRatios((known) => ({ ...known, [src]: naturalWidth / naturalHeight }));
                      }
                }
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
