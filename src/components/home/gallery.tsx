"use client";

import { useEffect, useRef, useState } from "react";
import type { Translations } from "@/lib/i18n";
import { Icon } from "./icon";
import { RemoteImage } from "./remote-image";

interface Props {
  images: string[];
  title: string;
  portrait: boolean;
  joined?: number[];
  t: Translations["projects"];
}

const EDGE = 4; // Kaydırma konumu kesirli olabildiği için pay

export function Gallery({ images, title, portrait, joined = [], t }: Props) {
  const strip = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(1);
  const [scrollable, setScrollable] = useState(images.length > 1);

  const offsets = (el: HTMLElement) => {
    const items = Array.from(el.children) as HTMLElement[];
    return items.map((item) => item.offsetLeft - items[0].offsetLeft);
  };
  const atEnd = (el: HTMLElement) => el.scrollLeft + el.clientWidth >= el.scrollWidth - EDGE;

  const update = () => {
    const el = strip.current;
    if (!el) return;
    setScrollable(el.scrollWidth > el.clientWidth + EDGE);
    const passed = offsets(el).filter((left) => left <= el.scrollLeft + el.children[0].clientWidth / 2).length;
    setCurrent(atEnd(el) ? images.length : Math.max(1, passed));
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
          return (
            <div key={`${src}-${i}`} className={["shot", portrait ? "shot-portrait" : "shot-wide", ...joins].filter(Boolean).join(" ")}>
              <RemoteImage
                src={src}
                alt={`${title} ${t.screenshot} ${i + 1}`}
                fill
                sizes={portrait ? "(min-width: 1680px) 330px, (min-width: 1124px) 236px, 210px" : "(min-width: 720px) 640px, 85vw"}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
