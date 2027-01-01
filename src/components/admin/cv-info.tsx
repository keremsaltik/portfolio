"use client";

import { useEffect, useState } from "react";
import { readCvInfo, type CvInfo as Info } from "@/lib/cv";

const formatDate = (date: Date) =>
  date.toLocaleString("tr-TR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });

/** Yayındaki CV'nin yüklenme zamanı ve PDF başlığı. Adres değişince key={url} ile sıfırlanır. */
export function CvInfo({ url }: { url: string }) {
  const [info, setInfo] = useState<Info | "error" | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    readCvInfo(url, controller.signal)
      .then(setInfo)
      .catch(() => {
        if (!controller.signal.aborted) setInfo("error");
      });
    return () => controller.abort();
  }, [url]);

  if (info === null) return <p className="text-xs text-zinc-400">Dosya bilgisi okunuyor...</p>;
  if (info === "error") return <p className="text-xs text-amber-400">Dosya bilgisi okunamadı.</p>;

  return (
    <dl className="text-xs text-zinc-400 space-y-0.5">
      <div>
        <dt className="inline">Yüklenme: </dt>
        <dd className="inline font-semibold text-zinc-200">{info.uploadedAt ? formatDate(info.uploadedAt) : "bilinmiyor"}</dd>
      </div>
      <div className="break-words">
        <dt className="inline">PDF başlığı: </dt>
        <dd className="inline font-semibold text-zinc-200">{info.title ?? "yok"}</dd>
      </div>
    </dl>
  );
}
