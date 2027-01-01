import type { CSSProperties } from "react";
import { DEFAULT_RATIO } from "@/lib/ratio";
import { RemoteImage } from "./remote-image";

/** Büyük kartın görseli. Süs sayılır: aynı görsel galeride açıklamasıyla yer alır. */
export function CardImage({ src, ratio = DEFAULT_RATIO }: { src: string; ratio?: number }) {
  const width = Math.ceil(Math.min(560, 648 * ratio)); // home.css'teki .card-image genişliği
  return (
    <div className="image-area" aria-hidden="true">
      <div className="image-frame">
        <div className="card-image" style={{ "--ratio": ratio } as CSSProperties}>
          <RemoteImage src={src} alt="" fill sizes={`(min-width: 1680px) ${Math.ceil(width * 1.4)}px, ${width}px`} />
        </div>
      </div>
    </div>
  );
}
