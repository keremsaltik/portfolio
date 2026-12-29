"use client";

import { useEffect, useRef } from "react";
import { SIGNATURE } from "./signature-paths";

// Harfler dolgu olarak durur; maskedeki kalem izi çizildikçe görünür olurlar.
// JavaScript yoksa veya hareket azaltma açıksa imza baştan görünür.
export function Signature() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    el.classList.add("wait");
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        el.classList.replace("wait", "go");
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      el.classList.remove("wait");
    };
  }, []);

  return (
    <svg ref={ref} className="sign" role="img" aria-label="Kerem Saltık" viewBox="0 0 451 108">
      <defs>
        {SIGNATURE.map((letter, i) => (
          <mask key={i} id={`ks${i}`} maskUnits="userSpaceOnUse" x="-10" y="-10" width="467" height="140">
            <g className="pen" fill="none" stroke="#fff" strokeWidth={letter.width} strokeLinecap="round" strokeLinejoin="round">
              {letter.strokes.map(([path, delay, duration]) => (
                <path key={path} d={path} pathLength="1" style={{ animationDelay: `${delay}s`, animationDuration: `${duration}s` }} />
              ))}
            </g>
          </mask>
        ))}
      </defs>
      <g fill="currentColor">
        {SIGNATURE.map((letter, i) => (
          <path key={i} mask={`url(#ks${i})`} d={letter.shape} />
        ))}
      </g>
    </svg>
  );
}
